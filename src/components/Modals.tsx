import { Camera, Trash2, X } from 'lucide-react';
import { ALL_AVATARS } from '../data/initialData';
import type { UserProfile, VipAvailability } from '../types';
import { AvatarBadge } from './AvatarBadge';

interface PhotoModalProps {
  open: boolean;
  user: UserProfile | null;
  vipAvailability: VipAvailability;
  onClose: () => void;
  onUpdateAvatar: (avatarId: string, customPhoto?: string) => void;
}

export function PhotoModal({
  open,
  user,
  onClose,
  onUpdateAvatar,
}: PhotoModalProps) {
  if (!open || !user) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateAvatar(user.avatarId, reader.result);
        onClose();
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-spaceAngel/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-modal-title"
        className="bg-white border border-tiffanyStone rounded-2xl max-w-md w-full max-h-[88vh] overflow-y-auto p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 id="photo-modal-title" className="font-bold text-lg text-spaceAngel">
            Icono y Foto de Perfil
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1.5 rounded-lg text-moradoOscuro hover:bg-bridalWhite cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3 mb-5 py-4 bg-bridalWhite rounded-xl border border-tiffanyStone/50">
          <AvatarBadge
            avatarId={user.avatarId}
            customPhoto={user.customPhoto}
            name={user.name}
            size="lg"
          />
          <p className="text-sm font-bold text-spaceAngel">{user.name}</p>
        </div>

        <p className="text-xs font-semibold text-spaceAngel mb-2.5">
          Escoger icono ilustrado (25 opciones)
        </p>
        <div className="grid grid-cols-5 gap-2 mb-5">
          {ALL_AVATARS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onUpdateAvatar(preset.id, undefined);
                onClose();
              }}
              className={`flex items-center justify-center p-0.5 rounded-full transition-all cursor-pointer ${
                !user.customPhoto && user.avatarId === preset.id
                  ? 'ring-3 ring-spaceAngel scale-105'
                  : 'opacity-85 hover:opacity-100'
              }`}
              title={preset.label}
            >
              <AvatarBadge avatarId={preset.id} size="md" />
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-breonneBlue hover:bg-spaceAngel text-white text-xs font-semibold cursor-pointer transition-colors">
            <Camera className="w-4 h-4" />
            <span>Subir nueva fotografía</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>

          {user.customPhoto && (
            <button
              type="button"
              onClick={() => {
                onUpdateAvatar(ALL_AVATARS[0].id, undefined);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Borrar foto personalizada</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
