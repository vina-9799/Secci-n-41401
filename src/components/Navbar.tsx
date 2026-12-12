import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Camera,
  CheckCircle2,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/initialData';
import type { NotificationItem, PageId, UserProfile } from '../types';
import { AvatarBadge } from './AvatarBadge';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  user: UserProfile | null;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenPhotoModal: () => void;
  onLogout: () => void;
}

const MENU_ITEMS: { id: PageId; label: string }[] = [
  { id: 'portada', label: '1–2. Portada y Bienvenida' },
  { id: 'informacion', label: '3. Información y Croquis' },
  { id: 'documento1', label: '4. Documento 1' },
  { id: 'plan', label: '5. Plan de Intervención' },
  { id: 'conocenos', label: '6. Conócenos' },
  { id: 'comentarios', label: '7. Foro Comunitario' },
];

export function Navbar({
  activePage,
  onNavigate,
  user,
  notifications,
  onMarkAllRead,
  onOpenPhotoModal,
  onLogout,
}: NavbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isVerified = Boolean(user && user.emailVerified);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 bg-spaceAngel text-white z-50 border-b border-calmDay/30 shadow-sm">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 md:px-8 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => isVerified && onNavigate('portada')}
          className={`flex items-center gap-2.5 sm:gap-3 text-left shrink-0 ${
            isVerified ? 'cursor-pointer hover:opacity-95 transition-opacity' : 'cursor-default'
          }`}
        >
          <div className="flex items-center gap-2 shrink-0">
            <img
              src={ASSETS.logoUnelmlk}
              alt="UNELMLK"
              referrerPolicy="no-referrer"
              className="h-9 sm:h-10 w-auto object-contain"
            />
            <img
              src={ASSETS.logoPsicologia}
              alt="Psicología Social"
              referrerPolicy="no-referrer"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </div>
          <span className="font-extrabold text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
            La Tiama: sector I
          </span>
        </button>

        {/* Before email verification: NO 3-bar menu and NO notification bell */}
        {!isVerified ? (
          <p className="text-[11px] sm:text-xs text-yorkPlum font-medium whitespace-nowrap truncate">
            Psicología Social · UNELMLK · 41401
          </p>
        ) : (
          <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setMenuOpen(false);
                }}
                aria-label="Notificaciones"
                aria-expanded={notifOpen}
                className="relative p-2 rounded-lg text-white hover:text-yorkPlum hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white rounded-full text-[10px] min-w-[18px] h-[18px] px-1 flex items-center justify-center font-bold tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white text-spaceAngel rounded-xl shadow-xl border border-tiffanyStone p-4 z-50">
                  <div className="flex justify-between items-center border-b border-yorkPlum pb-2.5 mb-2.5">
                    <span className="font-bold text-xs tracking-wide text-spaceAngel">
                      Notificaciones
                    </span>
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs text-breonneBlue hover:underline font-semibold cursor-pointer"
                    >
                      Marcar leídas
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="text-xs text-breonneBlue text-center py-4">
                      Sin notificaciones nuevas.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-lg border text-xs transition-colors ${
                            n.read
                              ? 'bg-white border-yorkPlum/60 text-breonneBlue'
                              : 'bg-bridalWhite border-tiffanyStone text-spaceAngel'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="font-semibold">{n.title}</span>
                            <span className="text-[11px] text-breonneBlue shrink-0">
                              {n.time}
                            </span>
                          </div>
                          <p className="text-breonneBlue leading-relaxed">{n.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Verified Profile Cluster */}
            {user && (
              <div className="flex items-center gap-2 bg-white/10 pl-1.5 pr-2.5 py-1 rounded-full">
                <AvatarBadge
                  avatarId={user.avatarId}
                  customPhoto={user.customPhoto}
                  name={user.name}
                  size="sm"
                />
                <span className="text-xs md:text-sm font-semibold max-w-[88px] md:max-w-[130px] truncate whitespace-nowrap">
                  {user.name}
                </span>
                <span title="Correo verificado" className="text-emerald-300 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <button
                  type="button"
                  onClick={onOpenPhotoModal}
                  title="Cambiar o borrar foto"
                  aria-label="Cambiar o borrar foto"
                  className="text-yorkPlum hover:text-white p-1 transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                  className="text-red-200 hover:text-white p-1 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Three-bar menu (unlocked after verification) */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={menuOpen}
                className="p-2 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white text-spaceAngel rounded-xl shadow-xl border border-tiffanyStone p-3 z-50">
                  <p className="font-bold text-xs text-spaceAngel px-2 pb-2 border-b border-yorkPlum mb-2">
                    Recorrido del Proyecto
                  </p>
                  <div className="space-y-1 text-xs">
                    {MENU_ITEMS.map((item) => {
                      const active = activePage === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onNavigate(item.id);
                            setMenuOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-spaceAngel text-white'
                              : 'text-spaceAngel hover:bg-bridalWhite'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                    <p className="px-3 pt-2 mt-2 border-t border-yorkPlum text-[11px] text-breonneBlue leading-relaxed">
                      Navega entre las 7 páginas del proyecto.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
