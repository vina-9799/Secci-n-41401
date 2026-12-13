import { useEffect, useState, type FormEvent } from 'react';
import { Camera, CheckCircle2, Clock, LogOut, Trash2, UserCheck, X } from 'lucide-react';
import { ALL_AVATARS } from '../data/initialData';
import { NAME_CHANGE_COOLDOWN_MS } from '../firebase';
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

interface AccountModalProps {
  open: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onOpenPhotoModal: () => void;
  onUpdateDisplayName: (newName: string) => Promise<string | null>;
  onLogout: () => void;
}

export function AccountModal({
  open,
  user,
  onClose,
  onOpenPhotoModal,
  onUpdateDisplayName,
  onLogout,
}: AccountModalProps) {
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (open && user) {
      setNameInput(user.name);
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [open, user]);

  if (!open || !user) return null;

  const now = Date.now();
  const lastUpdated = user.nameUpdatedAtMs;
  const elapsed = typeof lastUpdated === 'number' ? now - lastUpdated : NAME_CHANGE_COOLDOWN_MS;
  const canRenameNow = elapsed >= NAME_CHANGE_COOLDOWN_MS;
  const daysRemaining = canRenameNow
    ? 0
    : Math.max(1, Math.ceil((NAME_CHANGE_COOLDOWN_MS - elapsed) / (24 * 60 * 60 * 1000)));

  const handleRenameSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmed = nameInput.trim();
    if (!trimmed) {
      setErrorMsg('Escribe el nuevo nombre de usuario.');
      return;
    }
    if (trimmed === user.name.trim()) {
      setErrorMsg('El nombre ingresado es igual al actual.');
      return;
    }

    setSaving(true);
    try {
      const err = await onUpdateDisplayName(trimmed);
      if (err) {
        setErrorMsg(err);
      } else {
        setSuccessMsg('Nombre de usuario actualizado correctamente.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-spaceAngel/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        className="bg-white border border-tiffanyStone rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 id="account-modal-title" className="font-bold text-lg text-spaceAngel flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-breonneBlue" />
            <span>Mi Cuenta</span>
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

        {/* Resumen de usuario */}
        <div className="flex items-center gap-3.5 p-4 rounded-xl bg-bridalWhite border border-tiffanyStone/50">
          <AvatarBadge
            avatarId={user.avatarId}
            customPhoto={user.customPhoto}
            name={user.name}
            size="lg"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-spaceAngel truncate">{user.name}</p>
            <p className="text-xs text-breonneBlue truncate">{user.email}</p>
            <p className="text-[11px] font-medium text-moradoOscuro truncate mt-0.5">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPhotoModal();
            }}
            className="p-2 rounded-lg bg-white border border-tiffanyStone/70 hover:bg-[#DCEAF7] text-spaceAngel transition-colors cursor-pointer shrink-0"
            title="Cambiar icono o foto"
            aria-label="Cambiar icono o foto"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        {/* Cambio de nombre de usuario (1 vez cada 30 días) */}
        <form onSubmit={handleRenameSubmit} className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="account-username-input"
              className="text-xs font-bold text-spaceAngel"
            >
              Nombre de usuario
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-breonneBlue">
              <Clock className="w-3 h-3" />
              1 cambio cada 30 días
            </span>
          </div>

          <input
            id="account-username-input"
            type="text"
            maxLength={60}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            disabled={!canRenameNow || saving}
            className="input-estilo text-sm disabled:opacity-60 disabled:bg-slate-50"
            placeholder="Tu nombre visible"
          />

          {!canRenameNow && (
            <p className="text-xs text-moradoProfundo bg-yorkPlum/30 border border-tiffanyStone/60 rounded-lg px-3 py-2">
              Ya modificaste tu usuario recientemente. Podrás volver a cambiarlo en{' '}
              <strong className="tabular-nums">
                {daysRemaining} {daysRemaining === 1 ? 'día' : 'días'}
              </strong>
              .
            </p>
          )}

          {errorMsg && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={!canRenameNow || saving || nameInput.trim() === user.name.trim() || !nameInput.trim()}
            className="w-full py-2.5 px-4 rounded-xl bg-spaceAngel hover:bg-breonneBlue disabled:opacity-50 disabled:pointer-events-none text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            {saving ? 'Guardando nombre...' : 'Guardar nuevo nombre'}
          </button>
        </form>

        <div className="pt-3 border-t border-yorkPlum/70">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Salir de la cuenta</span>
          </button>
        </div>
      </div>
    </div>
  );
}
