import React, { useState } from 'react';
import {
  LifeBuoy,
  ShieldAlert,
  Phone,
  Ambulance,
  ShieldCheck,
  X,
  Ticket,
  Plus,
  Send,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageSquare,
  Video
} from 'lucide-react';
import { TutorialVideoPlayerModal } from '../../common/TutorialVideoPlayerModal';
import {
  RiderSupportTicket,
  RiderTicketCategory,
  RiderTicketPriority,
  RiderTicketStatus
} from '../../../types';
import { useTomattto } from '../../../context/TomatttoContext';

interface RiderSupportSectionProps {
  onOpenSosModal: () => void;
  riderId?: string;
  riderName?: string;
  riderPhone?: string;
  activeOrderId?: string;
}

const CATEGORY_LABELS: Record<RiderTicketCategory, string> = {
  payout_dispute: 'Payout & Earnings',
  order_issue: 'Order / Pickup Issue',
  customer_issue: 'Customer Issue',
  kyc_documents: 'KYC & Documents',
  vehicle_sos: 'Vehicle / Breakdown',
  app_bug: 'App Technical Bug',
  other: 'Other Issue'
};

const STATUS_STYLES: Record<RiderTicketStatus, { label: string; bg: string; color: string }> = {
  open: { label: 'OPEN', bg: 'rgba(231, 76, 60, 0.15)', color: '#EF4444' },
  in_progress: { label: 'IN PROGRESS', bg: 'rgba(245, 158, 11, 0.16)', color: '#F59E0B' },
  resolved: { label: 'RESOLVED', bg: 'rgba(46, 204, 113, 0.16)', color: '#10B981' },
  closed: { label: 'CLOSED', bg: 'rgba(156, 163, 175, 0.18)', color: '#9CA3AF' }
};

const PRIORITY_COLORS: Record<RiderTicketPriority, string> = {
  low: '#6B7280',
  medium: '#3B82F6',
  high: '#F59E0B',
  urgent: '#EF4444'
};

export const RiderSupportSection: React.FC<RiderSupportSectionProps> = ({
  onOpenSosModal,
  riderId,
  riderName = 'Delivery Partner',
  riderPhone = '',
  activeOrderId
}) => {
  const { riderTickets, createRiderTicket, replyToRiderTicket, refreshRiderTickets } = useTomattto();

  const [activeGuideline, setActiveGuideline] = useState<{ title: string; detail: string } | null>(null);
  const [isTutorialsOpen, setIsTutorialsOpen] = useState(false);
  const [showInsuranceCard, setShowInsuranceCard] = useState(false);
  const [ticketView, setTicketView] = useState<'list' | 'create' | 'detail'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | RiderTicketStatus>('all');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // Create Ticket Form State
  const [category, setCategory] = useState<RiderTicketCategory>('order_issue');
  const [priority, setPriority] = useState<RiderTicketPriority>('medium');
  const [orderIdInput, setOrderIdInput] = useState<string>(activeOrderId || '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [replyInput, setReplyInput] = useState('');

  const myTickets = riderTickets.filter((t) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    return true;
  });

  const selectedTicket: RiderSupportTicket | undefined = riderTickets.find(
    (t) => t.id === selectedTicketId
  );

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      setFormError('Please enter a short subject for your issue.');
      return;
    }
    if (description.trim().length < 8) {
      setFormError('Please describe your issue in at least a few words.');
      return;
    }
    setFormError('');
    const created = createRiderTicket({
      riderId,
      riderName,
      riderPhone,
      category,
      priority,
      subject,
      description,
      orderId: orderIdInput.trim() || undefined
    });
    setSubject('');
    setDescription('');
    setOrderIdInput(activeOrderId || '');
    setSelectedTicketId(created.id);
    setTicketView('detail');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyInput.trim()) return;
    replyToRiderTicket(selectedTicket.id, 'rider', riderName, replyInput.trim());
    setReplyInput('');
  };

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
      detail: 'If your vehicle breaks down during an active ride, raise an Urgent ticket or open Emergency SOS to request order reassignment to the nearest available fleet partner.'
    },
    {
      title: 'Accidental Injury & Medical Coverage',
      desc: 'Active trip emergency medical hospitalization coverage details.',
      action: 'Medical Coverage Info',
      detail: 'Every active delivery trip is covered under the G1 Bites Fleet Partner accidental insurance scheme. In any serious medical emergency, dial 112 immediately.'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* 0. AI Video Tutorials Card */}
      <div
        onClick={() => setIsTutorialsOpen(true)}
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 14px)',
          border: '1px solid var(--color-border)',
          padding: '14px 16px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          cursor: 'pointer'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
            <Video size={20} />
          </div>
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0 }}>
              AI Tutorial Videos (How to Use)
            </h4>
            <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
              Watch step-by-step voice-guided tutorials in your language
            </p>
          </div>
        </div>
        <span
          style={{
            padding: '6px 12px',
            borderRadius: '999px',
            backgroundColor: 'var(--color-primary)',
            color: '#FFFFFF',
            fontSize: '11px',
            fontWeight: 800,
            flexShrink: 0
          }}
        >
          Watch
        </span>
      </div>

      {/* 1. Rider Support Ticket System */}
      <div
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
        {/* Ticket Center Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Ticket size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>
                Rider Support Tickets
              </h3>
              <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
                Raise any issue directly to Admin Fleet Support
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {ticketView !== 'create' && (
              <button
                type="button"
                onClick={() => {
                  refreshRiderTickets();
                  setTicketView('create');
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md, 8px)',
                  backgroundColor: 'var(--color-primary)',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-glow)'
                }}
              >
                <Plus size={14} />
                <span>Raise Ticket</span>
              </button>
            )}
            {ticketView !== 'list' && (
              <button
                type="button"
                onClick={() => setTicketView('list')}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md, 8px)',
                  backgroundColor: 'var(--color-surface-muted)',
                  color: 'var(--color-text-main)',
                  border: '1px solid var(--color-border)',
                  fontSize: '12px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer'
                }}
              >
                <ArrowLeft size={14} />
                <span>My Tickets ({riderTickets.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* View A: Create Ticket Form */}
        {ticketView === 'create' && (
          <form onSubmit={handleCreateTicket} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '5px' }}>
                Issue Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RiderTicketCategory)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md, 8px)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg)',
                  color: 'var(--color-text-main)',
                  fontSize: '13px',
                  fontWeight: 600
                }}
              >
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '5px' }}>
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as RiderTicketPriority)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md, 8px)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text-main)',
                    fontSize: '13px',
                    fontWeight: 600
                  }}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '5px' }}>
                  Order ID (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. ORD-1024"
                  value={orderIdInput}
                  onChange={(e) => setOrderIdInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md, 8px)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text-main)',
                    fontSize: '13px'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '5px' }}>
                Subject *
              </label>
              <input
                type="text"
                placeholder="Brief summary of the issue"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md, 8px)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg)',
                  color: 'var(--color-text-main)',
                  fontSize: '13px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '5px' }}>
                Description *
              </label>
              <textarea
                rows={3}
                placeholder="Explain what happened, amount/order details, or screenshots/steps..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md, 8px)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg)',
                  color: 'var(--color-text-main)',
                  fontSize: '13px',
                  resize: 'vertical'
                }}
              />
            </div>

            {formError && (
              <div style={{ fontSize: '12px', color: '#EF4444', fontWeight: 600 }}>
                {formError}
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
              Submit Support Ticket
            </button>
          </form>
        )}

        {/* View B: Ticket List */}
        {ticketView === 'list' && (
          <>
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }} className="no-scrollbar">
              {(['all', 'open', 'in_progress', 'resolved', 'closed'] as const).map((st) => {
                const active = statusFilter === st;
                const label =
                  st === 'all'
                    ? `All (${riderTickets.length})`
                    : `${STATUS_STYLES[st].label} (${riderTickets.filter((t) => t.status === st).length})`;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    style={{
                      whiteSpace: 'nowrap',
                      padding: '5px 10px',
                      borderRadius: 'var(--radius-full, 999px)',
                      fontSize: '11px',
                      fontWeight: 700,
                      border: active ? 'none' : '1px solid var(--color-border)',
                      backgroundColor: active ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                      color: active ? '#FFFFFF' : 'var(--color-text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {myTickets.length === 0 ? (
              <div
                style={{
                  padding: '24px 16px',
                  textAlign: 'center',
                  backgroundColor: 'var(--color-surface-muted)',
                  borderRadius: 'var(--radius-md, 8px)',
                  border: '1px dashed var(--color-border)'
                }}
              >
                <Ticket size={28} color="var(--color-text-muted)" style={{ margin: '0 auto 8px', opacity: 0.6 }} />
                <div style={{ fontSize: '13px', fontWeight: 700 }}>No support tickets yet</div>
                <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '4px 0 12px' }}>
                  Facing a payout, order, KYC, or app issue? Raise a ticket for our Admin team.
                </p>
                <button
                  type="button"
                  onClick={() => setTicketView('create')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-md, 8px)',
                    backgroundColor: 'var(--color-primary)',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  + Raise First Ticket
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {myTickets.map((t) => {
                  const st = STATUS_STYLES[t.status];
                  return (
                    <div
                      key={t.id}
                      onClick={() => {
                        setSelectedTicketId(t.id);
                        setTicketView('detail');
                      }}
                      style={{
                        padding: '12px',
                        borderRadius: 'var(--radius-md, 8px)',
                        backgroundColor: 'var(--color-surface-muted)',
                        border: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)' }}>
                            {t.id}
                          </span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '2px 7px',
                              borderRadius: '4px',
                              backgroundColor: st.bg,
                              color: st.color
                            }}
                          >
                            {st.label}
                          </span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              color: PRIORITY_COLORS[t.priority],
                              textTransform: 'uppercase'
                            }}
                          >
                            • {t.priority}
                          </span>
                        </div>
                        <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                          {new Date(t.updatedAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-main)' }}>
                        {t.subject}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                        <span>{CATEGORY_LABELS[t.category]}{t.orderId ? ` • #${t.orderId}` : ''}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <MessageSquare size={12} />
                          {t.messages.length}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* View C: Ticket Detail & Live Thread */}
        {ticketView === 'detail' && selectedTicket && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-surface-muted)',
                border: '1px solid var(--color-border)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-primary)' }}>
                  {selectedTicket.id}
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: '4px',
                    backgroundColor: STATUS_STYLES[selectedTicket.status].bg,
                    color: STATUS_STYLES[selectedTicket.status].color
                  }}
                >
                  {STATUS_STYLES[selectedTicket.status].label}
                </span>
              </div>
              <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '6px 0 4px' }}>
                {selectedTicket.subject}
              </h4>
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                {CATEGORY_LABELS[selectedTicket.category]} • Priority: <b style={{ textTransform: 'uppercase' }}>{selectedTicket.priority}</b>
                {selectedTicket.orderId ? ` • Order: ${selectedTicket.orderId}` : ''}
              </div>
              {selectedTicket.adminNotes && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(46, 204, 113, 0.1)',
                    border: '1px solid rgba(46, 204, 113, 0.25)',
                    fontSize: '11.5px',
                    color: 'var(--color-text-main)'
                  }}
                >
                  <b>Admin Resolution Note:</b> {selectedTicket.adminNotes}
                </div>
              )}
            </div>

            {/* Thread Messages */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto', padding: '4px 0' }}>
              {selectedTicket.messages.map((m) => {
                const isRider = m.sender === 'rider';
                return (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: isRider ? 'flex-end' : 'flex-start',
                      maxWidth: '85%',
                      padding: '9px 12px',
                      borderRadius: isRider ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                      backgroundColor: isRider ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                      color: isRider ? '#FFFFFF' : 'var(--color-text-main)',
                      border: isRider ? 'none' : '1px solid var(--color-border)',
                      fontSize: '12.5px',
                      lineHeight: 1.4
                    }}
                  >
                    <div style={{ fontSize: '10px', fontWeight: 700, opacity: 0.8, marginBottom: '2px' }}>
                      {isRider ? 'You' : `${m.senderName} (Admin)`} • {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>
                  </div>
                );
              })}
            </div>

            {selectedTicket.status === 'closed' ? (
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', textAlign: 'center', padding: '8px' }}>
                This ticket is closed. Raise a new ticket if you need further help.
              </div>
            ) : (
              <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Add a reply for Admin support..."
                  value={replyInput}
                  onChange={(e) => setReplyInput(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-full, 999px)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text-main)',
                    fontSize: '12.5px'
                  }}
                />
                <button
                  type="submit"
                  disabled={!replyInput.trim()}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    backgroundColor: replyInput.trim() ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                    color: replyInput.trim() ? '#FFFFFF' : 'var(--color-text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: replyInput.trim() ? 'pointer' : 'default'
                  }}
                >
                  <Send size={15} />
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* 2. Dedicated Safety & Help Hub: SOS, Ambulance, Police, Insurance, Help Center */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(57, 0, 105, 0.94) 0%, rgba(30, 30, 36, 0.98) 100%)',
          borderRadius: 'var(--radius-lg, 14px)',
          border: '1.5px solid rgba(255, 255, 255, 0.14)',
          padding: '18px',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          color: '#FFFFFF'
        }}
      >
        <div>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: 800,
              color: '#FDE68A',
              textTransform: 'uppercase',
              letterSpacing: '0.6px'
            }}
          >
            24x7 RIDER SAFETY &amp; HELP HUB
          </span>
          <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#FFFFFF', margin: '2px 0 0' }}>
            Emergency, Insurance &amp; Help Center
          </h3>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)', margin: '2px 0 0' }}>
            Instant access to Fleet SOS, Ambulance, Police, Rider Insurance &amp; Helpdesk
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: '10px' }}>
          {/* 1. SOS */}
          <button
            type="button"
            onClick={onOpenSosModal}
            style={{
              padding: '12px 10px',
              borderRadius: '12px',
              backgroundColor: '#E74C3C',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 800,
              fontSize: '12px',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(231, 76, 60, 0.4)'
            }}
          >
            <ShieldAlert size={20} />
            <span>Fleet SOS</span>
          </button>

          {/* 2. Ambulance */}
          <a
            href="tel:108"
            style={{
              padding: '12px 10px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
              fontSize: '12px',
              textDecoration: 'none'
            }}
          >
            <Ambulance size={20} color="#6EE7B7" />
            <span>Ambulance (108)</span>
          </a>

          {/* 3. Police */}
          <a
            href="tel:100"
            style={{
              padding: '12px 10px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
              fontSize: '12px',
              textDecoration: 'none'
            }}
          >
            <Phone size={20} color="#93C5FD" />
            <span>Police (100)</span>
          </a>

          {/* 4. Insurance */}
          <button
            type="button"
            onClick={() => setShowInsuranceCard((prev) => !prev)}
            style={{
              padding: '12px 10px',
              borderRadius: '12px',
              backgroundColor: showInsuranceCard ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255, 255, 255, 0.1)',
              border: showInsuranceCard ? '1px solid #10B981' : '1px solid rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            <ShieldCheck size={20} color="#34D399" />
            <span>Insurance</span>
          </button>

          {/* 5. Help Center */}
          <button
            type="button"
            onClick={() => setTicketView('create')}
            style={{
              padding: '12px 10px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            <LifeBuoy size={20} color="#FDE68A" />
            <span>Help Center</span>
          </button>
        </div>

        {/* Expandable Rider Insurance Coverage & Claim Card */}
        {showInsuranceCard && (
          <div
            style={{
              padding: '14px',
              borderRadius: '12px',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#6EE7B7' }}>
                G1 Bites Fleet Partner Insurance (Active)
              </span>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#D1D5DB' }}>
                Policy #G1-INS-2026
              </span>
            </div>
            <div style={{ fontSize: '12px', color: '#E5E7EB', lineHeight: 1.45 }}>
              • Accidental &amp; Disability Coverage: <b>₹5,00,000</b><br />
              • Emergency Hospitalization Cover: <b>₹1,00,000</b><br />
              • Active automatically whenever your status is <b>ON DUTY</b>.
            </div>
            <button
              type="button"
              onClick={() => {
                setCategory('vehicle_sos');
                setPriority('urgent');
                setSubject('Insurance / Medical Claim Assistance');
                setTicketView('create');
              }}
              style={{
                alignSelf: 'flex-start',
                padding: '7px 12px',
                borderRadius: '8px',
                backgroundColor: '#10B981',
                color: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              File Insurance Claim Ticket
            </button>
          </div>
        )}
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
          <span style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>Dedicated Support Channels:</span> Use the Support Ticket System above for payout, order, KYC, or app issues, or launch Emergency SOS for urgent roadside dispatch.
        </div>
      </div>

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

      {/* 3. Dispatch Helpdesk & Operational Guidelines */}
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

      {/* 4. Daily Rider Safety Checkpoints */}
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

      {/* 5. Open Dedicated SOS Dialog Modal */}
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

      <TutorialVideoPlayerModal
        isOpen={isTutorialsOpen}
        onClose={() => setIsTutorialsOpen(false)}
        role="rider"
      />
    </div>
  );
};
