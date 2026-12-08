import { useProfile } from '../lib/profile.js';

export default function ProfileAvatar({ fallback, alt = '', className = '' }) {
  const { profile } = useProfile();
  return (
    <img
      src={profile?.avatar || fallback}
      alt={alt}
      className={className}
    />
  );
}

export function ProfileName({ fallback = 'CIXAM' }) {
  const { profile } = useProfile();
  const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ')
    || profile?.username
    || fallback;
  return <>{name}</>;
}
