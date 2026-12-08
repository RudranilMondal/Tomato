import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Navigation,
  Download,
  Compass,
  Lock,
  Unlock,
  Target,
  AlertTriangle
} from 'lucide-react';
import { useTomattto } from '../../context/TomatttoContext';
import { OperationalZone, ZoneOperationMode } from '../../types';
import { loadGoogleMapsScript, getCurrentGpsLocation } from '../../lib/maps';

const MODE_META: Record<
  ZoneOperationMode,
  { label: string; color: string; bg: string; desc: string }
> = {
  active: {
    label: 'Active',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.14)',
    desc: 'Orders & deliveries allowed in this zone'
  },
  stopped: {
    label: 'Operations Stopped',
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.14)',
    desc: 'Orders & dispatches are blocked in this zone'
  },
  exclusive_only: {
    label: 'Exclusive Only',
    color: '#3B82F6',
    bg: 'rgba(59, 130, 246, 0.14)',
    desc: 'Platform operates ONLY inside Exclusive Only zones'
  }
};

export const AdminZonalConfigSection: React.FC = () => {
  const {
    operationalZones,
    exclusiveZoneMode,
    setExclusiveZoneMode,
    addOperationalZone,
    updateOperationalZone,
    deleteOperationalZone,
    checkZoneServiceability,
    restaurants
  } = useTomattto();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const previewCircleRef = useRef<any>(null);
  const previewMarkerRef = useRef<any>(null);

  const [mapsReady, setMapsReady] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);

  const [zoneName, setZoneName] = useState('');
  const [zoneCity, setZoneCity] = useState('');
  const [lat, setLat] = useState<number>(22.5726);
  const [lng, setLng] = useState<number>(88.3639);
  const [radiusKm, setRadiusKm] = useState<number>(5);
  const [mode, setMode] = useState<ZoneOperationMode>('stopped');
  const [reason, setReason] = useState('');
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Zone Serviceability Simulator
  const [testAddress, setTestAddress] = useState('');
  const [testResult, setTestResult] = useState<{ allowed: boolean; reason?: string } | null>(null);

  // Load Google Maps
  useEffect(() => {
    let mounted = true;
    loadGoogleMapsScript(['places', 'geometry']).then((ok) => {
      if (!mounted) return;
      if (ok && window.google?.maps) {
        setMapsReady(true);
        setMapsError(null);
      } else {
        setMapsReady(false);
        setMapsError('Google Maps JS API key is missing or offline. You can still configure zones by coordinates and city.');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Initialize Map Instance
  useEffect(() => {
    if (!mapsReady || !mapContainerRef.current || mapInstanceRef.current) return;
    const g = window.google.maps;
    const center =
      operationalZones.length > 0
        ? { lat: operationalZones[0].lat, lng: operationalZones[0].lng }
        : { lat, lng };

    const map = new g.Map(mapContainerRef.current, {
      center,
      zoom: 12,
      mapTypeControl: true,
      streetViewControl: false,
      fullscreenControl: true
    });

    map.addListener('click', (e: any) => {
      const clickedLat = Number(e.latLng.lat().toFixed(6));
      const clickedLng = Number(e.latLng.lng().toFixed(6));
      setLat(clickedLat);
      setLng(clickedLng);

      // Reverse geocode clicked point if Geocoder is available
      try {
        const geocoder = new g.Geocoder();
        geocoder.geocode({ location: { lat: clickedLat, lng: clickedLng } }, (results: any, status: string) => {
          if (status === 'OK' && results?.[0]) {
            const comps = results[0].address_components || [];
            const locality =
              comps.find((c: any) => c.types.includes('sublocality_level_1'))?.long_name ||
              comps.find((c: any) => c.types.includes('locality'))?.long_name ||
              '';
            const cityComp =
              comps.find((c: any) => c.types.includes('locality'))?.long_name ||
              comps.find((c: any) => c.types.includes('administrative_area_level_2'))?.long_name ||
              '';
            if (locality && !zoneName) setZoneName(locality);
            if (cityComp && !zoneCity) setZoneCity(cityComp);
          }
        });
      } catch {}
    });

    mapInstanceRef.current = map;
  }, [mapsReady]);

  // Render Zone Circles & Restaurant Markers on Map
  useEffect(() => {
    if (!mapsReady || !mapInstanceRef.current) return;
    const g = window.google.maps;
    const map = mapInstanceRef.current;

    overlaysRef.current.forEach((o) => o.setMap(null));
    overlaysRef.current = [];

    operationalZones.forEach((z) => {
      const meta = MODE_META[z.mode];
      const circle = new g.Circle({
        map,
        center: { lat: z.lat, lng: z.lng },
        radius: z.radiusKm * 1000,
        strokeColor: meta.color,
        strokeOpacity: 0.9,
        strokeWeight: 2,
        fillColor: meta.color,
        fillOpacity: 0.2
      });
      const marker = new g.Marker({
        map,
        position: { lat: z.lat, lng: z.lng },
        title: `${z.name} (${meta.label})`
      });
      circle.addListener('click', () => {
        setEditingZoneId(z.id);
        setZoneName(z.name);
        setZoneCity(z.city);
        setLat(z.lat);
        setLng(z.lng);
        setRadiusKm(z.radiusKm);
        setMode(z.mode);
        setReason(z.reason || '');
      });
      overlaysRef.current.push(circle, marker);
    });

    // Plot restaurants that have coordinates
    restaurants.forEach((r: any) => {
      const rLat = Number(r.latitude ?? r.lat);
      const rLng = Number(r.longitude ?? r.lng);
      if (Number.isFinite(rLat) && Number.isFinite(rLng) && rLat !== 0 && rLng !== 0) {
        const restMarker = new g.Marker({
          map,
          position: { lat: rLat, lng: rLng },
          title: `Restaurant: ${r.name}`,
          icon: {
            path: g.SymbolPath.CIRCLE,
            scale: 6,
            fillColor: '#F59E0B',
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 1.5
          }
        });
        overlaysRef.current.push(restMarker);
      }
    });
  }, [mapsReady, operationalZones, restaurants]);

  // Render Draft Preview Circle
  useEffect(() => {
    if (!mapsReady || !mapInstanceRef.current) return;
    const g = window.google.maps;
    const map = mapInstanceRef.current;

    if (previewCircleRef.current) previewCircleRef.current.setMap(null);
    if (previewMarkerRef.current) previewMarkerRef.current.setMap(null);

    const meta = MODE_META[mode];
    previewCircleRef.current = new g.Circle({
      map,
      center: { lat, lng },
      radius: radiusKm * 1000,
      strokeColor: meta.color,
      strokeOpacity: 0.75,
      strokeWeight: 2,
      fillColor: meta.color,
      fillOpacity: 0.08,
      clickable: false
    });
    previewMarkerRef.current = new g.Marker({
      map,
      position: { lat, lng },
      title: 'Selected Zone Center'
    });
  }, [mapsReady, lat, lng, radiusKm, mode]);

  const handleLocateMe = async () => {
    try {
      const coords = await getCurrentGpsLocation();
      setLat(Number(coords.lat.toFixed(6)));
      setLng(Number(coords.lng.toFixed(6)));
      if (mapInstanceRef.current) {
        mapInstanceRef.current.panTo(coords);
        mapInstanceRef.current.setZoom(13);
      }
      setStatusBanner('Centered map on your current GPS coordinates.');
    } catch (err: any) {
      setStatusBanner(err?.message || 'Unable to fetch GPS coordinates.');
    }
  };

  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneName.trim() || !zoneCity.trim()) {
      setStatusBanner('Please provide both Zone Name and City.');
      return;
    }

    if (editingZoneId) {
      updateOperationalZone(editingZoneId, {
        name: zoneName.trim(),
        city: zoneCity.trim(),
        lat,
        lng,
        radiusKm,
        mode,
        reason: reason.trim() || undefined
      });
      setStatusBanner(`Updated zone "${zoneName.trim()}" (${MODE_META[mode].label}).`);
    } else {
      addOperationalZone({
        name: zoneName.trim(),
        city: zoneCity.trim(),
        lat,
        lng,
        radiusKm,
        mode,
        reason: reason.trim() || undefined
      });
      setStatusBanner(`Created zone "${zoneName.trim()}" (${MODE_META[mode].label}).`);
    }

    setEditingZoneId(null);
    setZoneName('');
    setZoneCity('');
    setReason('');
    setTimeout(() => setStatusBanner(null), 4000);
  };

  const handleFocusZone = (z: OperationalZone) => {
    setLat(z.lat);
    setLng(z.lng);
    setRadiusKm(z.radiusKm);
    setMode(z.mode);
    setZoneName(z.name);
    setZoneCity(z.city);
    setReason(z.reason || '');
    setEditingZoneId(z.id);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.panTo({ lat: z.lat, lng: z.lng });
      mapInstanceRef.current.setZoom(12);
    }
  };

  const exportZonesCSV = () => {
    const headers = ['Zone ID', 'Name', 'City', 'Latitude', 'Longitude', 'Radius (km)', 'Mode', 'Reason', 'Updated At'];
    const rows = operationalZones.map((z) => [
      z.id,
      z.name,
      z.city,
      z.lat,
      z.lng,
      z.radiusKm,
      z.mode,
      z.reason || '',
      z.updatedAt
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `G1Bites_Zonal_Config_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stoppedCount = operationalZones.filter((z) => z.mode === 'stopped').length;
  const exclusiveCount = operationalZones.filter((z) => z.mode === 'exclusive_only').length;
  const activeCount = operationalZones.filter((z) => z.mode === 'active').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Top Banner: Global Exclusive Mode + Stats */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '14px',
          border: '1px solid var(--color-border)',
          padding: '18px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={18} color="var(--color-primary)" />
            <h3 style={{ fontSize: '17px', fontWeight: 900, margin: 0 }}>
              Zonal Operations & Geofence Control (Google Maps)
            </h3>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
            Click on the map to define operational zones, pause service in specific areas, or restrict operations exclusively to selected zones.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setExclusiveZoneMode(!exclusiveZoneMode)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 14px',
              borderRadius: '10px',
              border: `1px solid ${exclusiveZoneMode ? '#3B82F6' : 'var(--color-border)'}`,
              backgroundColor: exclusiveZoneMode ? 'rgba(59, 130, 246, 0.14)' : 'var(--color-surface-muted)',
              color: exclusiveZoneMode ? '#3B82F6' : 'var(--color-text-main)',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            {exclusiveZoneMode ? <Lock size={14} /> : <Unlock size={14} />}
            <span>
              {exclusiveZoneMode ? 'Exclusive Zone Mode: ON' : 'Exclusive Zone Mode: OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={exportZonesCSV}
            disabled={operationalZones.length === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              borderRadius: '10px',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface-muted)',
              color: 'var(--color-text-main)',
              fontSize: '12px',
              fontWeight: 700,
              cursor: operationalZones.length === 0 ? 'not-allowed' : 'pointer',
              opacity: operationalZones.length === 0 ? 0.5 : 1
            }}
          >
            <Download size={14} />
            <span>Export Zones CSV</span>
          </button>
        </div>
      </div>

      {/* Mode KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
        <div style={{ padding: '14px 16px', borderRadius: '12px', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)' }}>TOTAL CONFIGURED ZONES</div>
          <div style={{ fontSize: '22px', fontWeight: 900, marginTop: '4px' }}>{operationalZones.length}</div>
        </div>
        <div style={{ padding: '14px 16px', borderRadius: '12px', backgroundColor: 'var(--color-surface)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#10B981' }}>ACTIVE ZONES</div>
          <div style={{ fontSize: '22px', fontWeight: 900, marginTop: '4px', color: '#10B981' }}>{activeCount}</div>
        </div>
        <div style={{ padding: '14px 16px', borderRadius: '12px', backgroundColor: 'var(--color-surface)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#EF4444' }}>OPERATIONS STOPPED</div>
          <div style={{ fontSize: '22px', fontWeight: 900, marginTop: '4px', color: '#EF4444' }}>{stoppedCount}</div>
        </div>
        <div style={{ padding: '14px 16px', borderRadius: '12px', backgroundColor: 'var(--color-surface)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#3B82F6' }}>EXCLUSIVE ONLY ZONES</div>
          <div style={{ fontSize: '22px', fontWeight: 900, marginTop: '4px', color: '#3B82F6' }}>{exclusiveCount}</div>
        </div>
      </div>

      {statusBanner && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: '10px',
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            color: '#10B981',
            fontSize: '12.5px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <CheckCircle2 size={15} />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Map + Zone Editor Split */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {/* Interactive Google Map */}
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: '14px',
            border: '1px solid var(--color-border)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 800 }}>
              Interactive Zone Map (Click anywhere to place pin)
            </span>
            <button
              type="button"
              onClick={handleLocateMe}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-text-main)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <Navigation size={12} />
              <span>Use GPS</span>
            </button>
          </div>

          {mapsError ? (
            <div
              style={{
                height: '380px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                color: 'var(--color-text-muted)',
                backgroundColor: 'var(--color-surface-muted)'
              }}
            >
              <AlertTriangle size={28} color="#F59E0B" style={{ marginBottom: '10px' }} />
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-main)' }}>
                Google Map Preview Unavailable
              </div>
              <p style={{ fontSize: '12px', maxWidth: '340px', marginTop: '6px' }}>{mapsError}</p>
            </div>
          ) : (
            <div ref={mapContainerRef} style={{ width: '100%', height: '380px' }} />
          )}
        </div>

        {/* Zone Form */}
        <form
          onSubmit={handleSaveZone}
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: '14px',
            border: '1px solid var(--color-border)',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>
              {editingZoneId ? 'Edit Operational Zone' : 'Add Operational Zone'}
            </h4>
            {editingZoneId && (
              <button
                type="button"
                onClick={() => {
                  setEditingZoneId(null);
                  setZoneName('');
                  setZoneCity('');
                  setReason('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-muted)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                Zone Name *
              </label>
              <input
                type="text"
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
                placeholder="e.g. Salt Lake Sector V"
                style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12.5px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                City *
              </label>
              <input
                type="text"
                value={zoneCity}
                onChange={(e) => setZoneCity(e.target.value)}
                placeholder="e.g. Kolkata"
                style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12.5px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                Latitude
              </label>
              <input
                type="number"
                step="0.000001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12.5px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                Longitude
              </label>
              <input
                type="number"
                step="0.000001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12.5px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                Radius ({radiusKm} km)
              </label>
              <input
                type="range"
                min={0.5}
                max={50}
                step={0.5}
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                style={{ width: '100%', marginTop: '8px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '6px' }}>
              Zone Operation Policy
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {(['active', 'stopped', 'exclusive_only'] as ZoneOperationMode[]).map((m) => {
                const meta = MODE_META[m];
                const selected = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    style={{
                      padding: '9px 8px',
                      borderRadius: '9px',
                      border: `1.5px solid ${selected ? meta.color : 'var(--color-border)'}`,
                      backgroundColor: selected ? meta.bg : 'var(--color-surface-muted)',
                      color: selected ? meta.color : 'var(--color-text-main)',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '5px' }}>
              {MODE_META[mode].desc}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px' }}>
              Operational Note / Block Reason
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Heavy rain waterlogging / Launch pilot zone"
              style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12.5px' }}
            />
          </div>

          <button
            type="submit"
            style={{
              marginTop: '4px',
              padding: '11px',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Plus size={15} />
            <span>{editingZoneId ? 'Save Zone Changes' : 'Create Operational Zone'}</span>
          </button>
        </form>
      </div>

      {/* Configured Zones List & Serviceability Checker */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: '14px',
            border: '1px solid var(--color-border)',
            padding: '18px'
          }}
        >
          <h4 style={{ fontSize: '15px', fontWeight: 800, margin: '0 0 12px' }}>
            Configured Zones ({operationalZones.length})
          </h4>
          {operationalZones.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '12.5px' }}>
              No zones configured yet. Click on the Google Map above and create a zone to control operations.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {operationalZones.map((z) => {
                const meta = MODE_META[z.mode];
                return (
                  <div
                    key={z.id}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--color-surface-muted)',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13.5px', fontWeight: 800 }}>{z.name}</span>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: '9999px',
                            backgroundColor: meta.bg,
                            color: meta.color
                          }}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', marginTop: '3px' }}>
                        {z.city} • Radius: {z.radiusKm} km • ({z.lat.toFixed(4)}, {z.lng.toFixed(4)})
                      </div>
                      {z.reason && (
                        <div style={{ fontSize: '11px', color: meta.color, marginTop: '2px', fontWeight: 600 }}>
                          {z.reason}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleFocusZone(z)}
                        title="Edit / Focus on Map"
                        style={{
                          padding: '6px 9px',
                          borderRadius: '7px',
                          border: '1px solid var(--color-border)',
                          backgroundColor: 'var(--color-surface)',
                          color: 'var(--color-text-main)',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Target size={12} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateOperationalZone(z.id, {
                            mode: z.mode === 'stopped' ? 'active' : 'stopped'
                          })
                        }
                        style={{
                          padding: '6px 9px',
                          borderRadius: '7px',
                          border: 'none',
                          backgroundColor: z.mode === 'stopped' ? '#10B981' : '#EF4444',
                          color: '#FFFFFF',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {z.mode === 'stopped' ? 'Resume' : 'Stop Ops'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteOperationalZone(z.id)}
                        title="Delete Zone"
                        style={{
                          padding: '6px',
                          borderRadius: '7px',
                          border: '1px solid rgba(239, 68, 68, 0.35)',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          color: '#EF4444',
                          cursor: 'pointer',
                          display: 'inline-flex'
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Zone Serviceability Tester */}
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: '14px',
            border: '1px solid var(--color-border)',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={16} color="var(--color-primary)" />
            <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>
              Zone Serviceability Check
            </h4>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: 0 }}>
            Verify whether an order address or city is currently permitted under your active Zonal Config rules.
          </p>

          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={testAddress}
              onChange={(e) => setTestAddress(e.target.value)}
              placeholder="Enter city or area (e.g. Salt Lake Sector V, Kolkata)"
              style={{ flex: 1, padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12.5px' }}
            />
            <button
              type="button"
              onClick={() => setTestResult(checkZoneServiceability(null, testAddress))}
              style={{
                padding: '9px 14px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              Test
            </button>
          </div>

          {testResult && (
            <div
              style={{
                padding: '12px',
                borderRadius: '10px',
                backgroundColor: testResult.allowed ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                border: `1px solid ${testResult.allowed ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
                color: testResult.allowed ? '#10B981' : '#EF4444',
                fontSize: '12.5px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {testResult.allowed ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              <span>
                {testResult.allowed
                  ? 'Allowed — Operations are active for this location.'
                  : testResult.reason || 'Blocked by Zonal Config.'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
