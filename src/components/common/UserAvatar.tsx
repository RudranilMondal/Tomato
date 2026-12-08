import React, { useState, useEffect } from 'react';
import { User } from 'lucide-react';

interface UserAvatarProps {
  src?: string;
  name?: string;
  size?: number;
  iconSize?: number;
  fallbackMode?: 'initial' | 'icon';
}

/**
 * Renders a user profile avatar with `referrerPolicy="no-referrer"` so Google
 * OAuth profile photos (`lh3.googleusercontent.com`) load across WebViews and
 * mobile browsers, plus a graceful fallback if the image fails to load.
 */
export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  size = 36,
  iconSize = 18,
  fallbackMode = 'initial'
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={name || 'User'}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    );
  }

  if (fallbackMode === 'icon') {
    return <User size={iconSize} color="var(--color-primary)" />;
  }

  return (
    <span style={{ fontSize: `${Math.max(12, Math.round(size * 0.36))}px`, fontWeight: 800, color: 'var(--color-primary)' }}>
      {(name || 'U').charAt(0).toUpperCase()}
    </span>
  );
};
