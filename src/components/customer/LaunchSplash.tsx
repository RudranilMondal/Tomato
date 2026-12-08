import React, { useEffect, useState } from 'react';

interface LaunchSplashProps {
  onFinish?: () => void;
  durationMs?: number;
  imageSrc?: string;
  title?: string;
  subtitle?: string;
  accentGradient?: string;
}

export const LaunchSplash: React.FC<LaunchSplashProps> = ({
  onFinish,
  durationMs = 3000,
  imageSrc = '/splash-hero.jpg',
  title = 'G1 Bites',
  subtitle = 'Hot, Fresh & Delivered to Your Doorstep',
  accentGradient = 'linear-gradient(180deg, rgba(255, 75, 58, 0.78) 0%, rgba(240, 74, 0, 0.88) 100%)'
}) => {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadingOut(true);
    }, Math.max(0, durationMs - 300));

    const doneTimer = setTimeout(() => {
      onFinish?.();
    }, durationMs);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs, onFinish]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        overflow: 'hidden',
        backgroundColor: '#1E1E24',
        opacity: fadingOut ? 0 : 1,
        transition: 'opacity 0.3s ease-out',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end'
      }}
    >
      {/* Full-bleed delivery hero image */}
      <img
        src={imageSrc}
        alt={title}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 25%'
        }}
      />

      {/* Subtle top vignette for status bar legibility */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '120px',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, transparent 100%)',
          pointerEvents: 'none'
        }}
      />

      {/* Half-oval translucent brand-orange layer saying G1 Bites */}
      <div
        style={{
          position: 'relative',
          width: '120%',
          marginLeft: '-10%',
          padding: '38px 14% max(34px, calc(env(safe-area-inset-bottom, 0px) + 24px))',
          borderTopLeftRadius: '50% 88px',
          borderTopRightRadius: '50% 88px',
          background: accentGradient,
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderTop: '1.5px solid rgba(255, 255, 255, 0.35)',
          boxShadow: '0 -12px 40px rgba(240, 74, 0, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          color: '#FFFFFF'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '6px'
          }}
        >
          <img
            src="/logo.png"
            alt="G1 Bites"
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              objectFit: 'cover',
              border: '2px solid rgba(255,255,255,0.85)',
              boxShadow: '0 4px 14px rgba(0,0,0,0.2)'
            }}
          />
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '34px',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
              textShadow: '0 2px 10px rgba(0,0,0,0.2)',
              margin: 0
            }}
          >
            {title}
          </h1>
        </div>

        <p
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.92)',
            letterSpacing: '0.02em',
            marginBottom: '16px'
          }}
        >
          {subtitle}
        </p>

        {/* Subtle 3s loading bar */}
        <div
          style={{
            width: '110px',
            height: '4px',
            borderRadius: '999px',
            backgroundColor: 'rgba(255, 255, 255, 0.28)',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#FFFFFF',
              borderRadius: '999px',
              transformOrigin: 'left center',
              animation: `splashProgress ${durationMs}ms linear forwards`
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes splashProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
};
