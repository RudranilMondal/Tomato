import React, { useState, useEffect } from 'react';
import { User, Phone, Mail, HeartPulse, MapPin, Bike, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { RiderVehicleType } from '../../types';

interface RiderCompleteProfileModalProps {
  isOpen: boolean;
  initialData: {
    fullName?: string;
    phone?: string;
    email?: string;
    bloodGroup?: string;
    city?: string;
    state?: string;
    vehicleType?: RiderVehicleType;
    vehicleModel?: string;
    vehicleNumber?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  };
  onSave: (data: {
    fullName: string;
    phone: string;
    email: string;
    bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';
    city: string;
    state: string;
    vehicleType: RiderVehicleType;
    vehicleModel: string;
    vehicleNumber: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
  }) => void;
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] as const;

export const RiderCompleteProfileModal: React.FC<RiderCompleteProfileModalProps> = ({
  isOpen,
  initialData,
  onSave
}) => {
  const [fullName, setFullName] = useState(initialData.fullName || '');
  const [phone, setPhone] = useState(initialData.phone || '');
  const [email, setEmail] = useState(initialData.email || '');
  const [bloodGroup, setBloodGroup] = useState<string>(initialData.bloodGroup || '');
  const [city, setCity] = useState(initialData.city || '');
  const [stateName, setStateName] = useState(initialData.state || '');
  const [vehicleType, setVehicleType] = useState<RiderVehicleType>(initialData.vehicleType || 'Motorcycle');
  const [vehicleModel, setVehicleModel] = useState(initialData.vehicleModel || '');
  const [vehicleNumber, setVehicleNumber] = useState(initialData.vehicleNumber || '');
  const [emergencyContactName, setEmergencyContactName] = useState(initialData.emergencyContactName || '');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(initialData.emergencyContactPhone || '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFullName(initialData.fullName && initialData.fullName !== 'Valued Customer' ? initialData.fullName : '');
      setPhone(initialData.phone || '');
      setEmail(initialData.email || '');
      setBloodGroup(initialData.bloodGroup || '');
      setCity(initialData.city || '');
      setStateName(initialData.state || '');
      setVehicleType(initialData.vehicleType || 'Motorcycle');
      setVehicleModel(initialData.vehicleModel || '');
      setVehicleNumber(initialData.vehicleNumber || '');
      setEmergencyContactName(initialData.emergencyContactName || '');
      setEmergencyContactPhone(initialData.emergencyContactPhone || '');
      setError('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!bloodGroup) {
      setError('Please select your blood group.');
      return;
    }
    if (!city.trim()) {
      setError('Please enter your city.');
      return;
    }

    setError('');
    onSave({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      bloodGroup: bloodGroup as (typeof BLOOD_GROUPS)[number],
      city: city.trim(),
      state: stateName.trim(),
      vehicleType,
      vehicleModel: vehicleModel.trim(),
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      emergencyContactName: emergencyContactName.trim(),
      emergencyContactPhone: emergencyContactPhone.trim()
    });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '10px',
    backgroundColor: 'var(--color-surface-muted)',
    border: '1px solid var(--color-border)',
    color: 'var(--color-text-main)',
    fontSize: '13px',
    outline: 'none'
  };

  const labelStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '11.5px',
    fontWeight: 700,
    color: 'var(--color-text-muted)',
    marginBottom: '5px'
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: 'var(--color-surface)',
          borderRadius: '18px',
          border: '1px solid var(--color-border)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
          color: 'var(--color-text-main)'
        }}
        className="no-scrollbar"
      >
        <div
          style={{
            padding: '18px 20px',
            background: 'linear-gradient(135deg, #3A0015 0%, #5C0122 100%)',
            color: '#FFFFFF'
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', color: '#E9D5FF' }}>
            G1 Bites Rider
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 900, margin: '4px 0 4px', color: '#FFFFFF' }}>
            Complete Your Rider Profile
          </h3>
          <p style={{ fontSize: '12px', color: '#D1D5DB', margin: 0 }}>
            Please enter your actual details to activate your delivery partner profile.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {error && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(231, 76, 60, 0.14)',
                border: '1px solid rgba(231, 76, 60, 0.35)',
                color: '#E74C3C',
                fontSize: '12px',
                fontWeight: 700
              }}
            >
              {error}
            </div>
          )}

          <div>
            <label style={labelStyle}>
              <User size={12} /> Full Name *
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={labelStyle}>
                <Phone size={12} /> Mobile Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>
                <HeartPulse size={12} /> Blood Group *
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                style={inputStyle}
              >
                <option value="">Select</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>
              <Mail size={12} /> Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={labelStyle}>
                <MapPin size={12} /> City *
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Your city"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>
                <MapPin size={12} /> State
              </label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Your state"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '10px' }}>
            <div style={{ ...labelStyle, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              <Bike size={13} color="var(--color-veg)" /> Vehicle Details (Optional)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as RiderVehicleType)}
                style={inputStyle}
              >
                <option value="Motorcycle">Motorcycle</option>
                <option value="Scooter">Scooter</option>
                <option value="EV Bike">EV Bike</option>
                <option value="Bicycle">Bicycle</option>
              </select>
              <input
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                placeholder="Reg. No (e.g. WB02AB1234)"
                style={inputStyle}
              />
            </div>
            <input
              type="text"
              value={vehicleModel}
              onChange={(e) => setVehicleModel(e.target.value)}
              placeholder="Vehicle Model (e.g. Honda Activa 6G)"
              style={{ ...inputStyle, marginTop: '8px' }}
            />
          </div>

          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '10px' }}>
            <div style={{ ...labelStyle, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              <ShieldCheck size={13} color="#E74C3C" /> Emergency Contact (Optional)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input
                type="text"
                value={emergencyContactName}
                onChange={(e) => setEmergencyContactName(e.target.value)}
                placeholder="Contact Name"
                style={inputStyle}
              />
              <input
                type="tel"
                value={emergencyContactPhone}
                onChange={(e) => setEmergencyContactPhone(e.target.value)}
                placeholder="Emergency Phone"
                style={inputStyle}
              />
            </div>
          </div>

          <button
            type="submit"
            style={{
              marginTop: '6px',
              width: '100%',
              padding: '12px',
              borderRadius: '10px',
              backgroundColor: 'var(--color-primary, #FF4B3A)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '14px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <CheckCircle2 size={16} />
            <span>Save & Continue</span>
          </button>
        </form>
      </div>
    </div>
  );
};
