import { ALL_AVATARS } from '../data/initialData';

interface AvatarBadgeProps {
  avatarId?: string;
  customPhoto?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function AvatarBadge({ avatarId, customPhoto, name, size = 'md' }: AvatarBadgeProps) {
  const sizeClasses =
    size === 'sm'
      ? 'w-7 h-7'
      : size === 'lg'
        ? 'w-16 h-16'
        : 'w-11 h-11';

  const src =
    customPhoto ||
    ALL_AVATARS.find((item) => item.id === avatarId)?.imageUrl ||
    ALL_AVATARS[0].imageUrl;

  return (
    <div
      className={`${sizeClasses} rounded-full overflow-hidden shrink-0 border-2 border-tiffanyStone bg-white shadow-xs`}
      title={name || 'Avatar de usuario'}
    >
      <img
        src={src}
        alt={name || 'Avatar'}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    </div>
  );
}
