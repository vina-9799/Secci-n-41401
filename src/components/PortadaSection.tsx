import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  RefreshCw,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { ALL_AVATARS, ASSETS } from '../data/initialData';
import type {
  RegisteredMemberInfo,
  UserProfile,
  UserRole,
  VipAvailability,
} from '../types';
import { AvatarBadge } from './AvatarBadge';

interface PortadaSectionProps {
  user: UserProfile | null;
  vipAvailability: VipAvailability;
  registeredCount: number;
  registeredMembers: RegisteredMemberInfo[];
  isAdmin: boolean;
  isSubmitting: boolean;
  verifiedRedirectEmail?: string | null;
  accountDeletedNotice?: string | null;
  onRegister: (data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    avatarId: string;
    customPhoto?: string;
  }) => Promise<string | null>;
  onLogin: (email: string, password: string) => Promise<string | null>;
  onGoogleSignIn: (preferred: {
    name?: string;
    role: string;
    avatarId: string;
  }) => Promise<string | null>;
  onResendVerification: () => Promise<string | null>;
  onCheckVerification: () => Promise<string | null>;
  onResetPendingRegistration: () => void;
  onDeleteAccount: () => Promise<string | null>;
  onAdminDeleteMember: (targetUid: string) => Promise<void>;
  onAdminClearOtherMembers: () => Promise<void>;
  onContinue: () => void;
}

const ONLINE_THRESHOLD_MS = 5 * 60 * 1000;

function formatRelativeLastSeen(lastSeenAtMs: number, nowMs: number): string {
  if (!lastSeenAtMs) return 'Sin actividad reciente';
  const diffMin = Math.max(0, Math.floor((nowMs - lastSeenAtMs) / 60_000));
  if (diffMin < 1) return 'Activo hace unos segundos';
  if (diffMin < 60) return `Visto hace ${diffMin} min`;
  const diffHours = Math.floor(diffHoursOrMin(diffMin));
  if (diffHours < 24) return `Visto hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return `Visto hace ${diffDays} d`;
}

function diffHoursOrMin(minutes: number): number {
  return minutes / 60;
}

export function PortadaSection({
  user,
  registeredCount,
  registeredMembers,
  isAdmin,
  isSubmitting,
  verifiedRedirectEmail,
  accountDeletedNotice,
  onRegister,
  onLogin,
  onGoogleSignIn,
  onResendVerification,
  onCheckVerification,
  onResetPendingRegistration,
  onDeleteAccount,
  onAdminDeleteMember,
  onAdminClearOtherMembers,
  onContinue,
}: PortadaSectionProps) {
  const [groupImgError, setGroupImgError] = useState(false);

  const [authMode, setAuthMode] = useState<'register' | 'login'>(
    verifiedRedirectEmail !== null && verifiedRedirectEmail !== undefined ? 'login' : 'register',
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState(verifiedRedirectEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [roleOption, setRoleOption] = useState<string>('Estudiante UNELMLK');
  const [customRole, setCustomRole] = useState('');
  const [avatarId, setAvatarId] = useState(ALL_AVATARS[0].id);
  const [customPhoto, setCustomPhoto] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState('');
  const [verifyNotice, setVerifyNotice] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [adminBusy, setAdminBusy] = useState(false);
  const [confirmClearOthers, setConfirmClearOthers] = useState(false);
  const [adminNotice, setAdminNotice] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!isAdmin) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [isAdmin]);

  useEffect(() => {
    if (verifiedRedirectEmail !== null && verifiedRedirectEmail !== undefined) {
      setAuthMode('login');
      if (verifiedRedirectEmail) setEmail(verifiedRedirectEmail);
    }
  }, [verifiedRedirectEmail]);

  const isVerified = Boolean(user && user.emailVerified);
  const isPendingVerification = Boolean(user && !user.emailVerified);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (authMode === 'register') {
      if (!name.trim()) {
        setFormError('Escribe el nombre de usuario que deseas mostrar.');
        return;
      }
      const resolvedRole = roleOption === 'Otro' ? customRole.trim() : roleOption;
      if (!resolvedRole) {
        setFormError('Especifica cuál es tu rol o participación en el espacio «Otro».');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setFormError('Ingresa un correo electrónico válido.');
        return;
      }
      if (password.length < 6) {
        setFormError('La clave debe tener al menos 6 caracteres.');
        return;
      }
      const err = await onRegister({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: resolvedRole,
        avatarId,
        customPhoto,
      });
      if (err) setFormError(err);
    } else {
      const err = await onLogin(email.trim().toLowerCase(), password);
      if (err) setFormError(err);
    }
  };

  return (
    <section className="pagina-animada pt-24 pb-16 px-4 md:px-8 relative z-10">
      <div className="max-w-4xl mx-auto">
        {/* ================= ENCABEZADO PORTADA ================= */}
        <div className="text-center flex flex-col items-center">
          {/* Subtítulo académico */}
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-breonneBlue mb-3 uppercase">
            Psicología social <span aria-hidden="true">·</span> Sección 41401{' '}
            <span aria-hidden="true">·</span> UNELMLK · Núcleo Yaritagua
          </p>

          {/* Título principal con tipografía swash estilizada */}
          <h1
            className="text-4xl sm:text-5xl md:text-6xl text-spaceAngel tracking-normal mb-2 max-w-3xl leading-tight"
            style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
          >
            La Tiama: sector I
          </h1>

          {/* Eslogan en cursiva + delimitación del área abordada entre paréntesis en cursiva */}
          <p
            className="text-2xl sm:text-3xl md:text-4xl text-breonneBlue font-semibold mb-2"
            style={{ fontFamily: 'var(--font-cursiva)' }}
          >
            «Somos seres sociales»
          </p>
          <p
            className="text-sm sm:text-base text-breonneBlue italic font-medium max-w-2xl mb-8 leading-relaxed"
            style={{ fontFamily: 'var(--font-editorial-italic)' }}
          >
            (El área abordada comprende desde la carrera 14 hasta la carrera 11, por la calle 23,
            e incluye los sectores El Goajiro, la avenida Perimetral y Francisco de Miranda.)
          </p>

          {/* Fotografía Grupal de la Sección 41401 */}
          <div className="w-full max-w-3xl bg-white p-3 md:p-4 rounded-2xl shadow-lg border border-tiffanyStone/60 mb-10">
            <div className="relative h-64 sm:h-80 md:h-[420px] w-full rounded-xl overflow-hidden bg-bridalWhite">
              {groupImgError ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-bridalWhite to-yorkPlum/40 p-6 text-spaceAngel">
                  <Users className="w-10 h-10 mb-2 text-moradoOscuro" />
                  <p className="font-bold text-base">Sección 41401 · Encuentro comunitario</p>
                </div>
              ) : (
                <img
                  src={ASSETS.grupoPortada}
                  alt="Sección 41401 · Encuentro comunitario"
                  referrerPolicy="no-referrer"
                  onError={() => setGroupImgError(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-spaceAngel/85 via-transparent to-transparent"
              />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-left">
                <p className="text-white text-xs sm:text-sm font-semibold tracking-wide">
                  Sección 41401 · Encuentro comunitario
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ================= PANEL DE REGISTRO / VERIFICACIÓN FIREBASE ================= */}
        {!isVerified && (
          <div className="max-w-2xl mx-auto bg-[#DCEAF7] border border-moradoOscuro/35 rounded-2xl p-6 md:p-8 shadow-sm">
            {isPendingVerification && user ? (
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-yorkPlum/60 flex items-center justify-center shrink-0 text-moradoOscuro">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-breonneBlue">
                      Verificación de correo electrónico
                    </p>
                    <h2 className="font-bold text-xl text-spaceAngel">
                      ¡Revisa tu aplicación de Gmail!
                    </h2>
                    <p className="text-sm text-breonneBlue mt-1 leading-relaxed">
                      Enviamos un correo real de verificación a{' '}
                      <strong className="text-spaceAngel">{user.email}</strong>. Abre tu bandeja
                      de entrada (o la carpeta de Spam si no aparece enseguida), haz clic en el
                      enlace de confirmación y vuelve aquí para desbloquear tu cuenta automáticamente.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-tiffanyStone bg-yorkPlum/35 p-5 space-y-3">
                  <p className="font-bold text-sm text-spaceAngel">
                    ¿Ya confirmaste el enlace en Gmail?
                  </p>
                  <p className="text-xs sm:text-sm text-spaceAngel/90 leading-relaxed">
                    Al regresar a esta ventana normalmente se activa sola; si lo abriste desde otra
                    aplicación, presiona el botón de abajo para verificar al instante:
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={async () => {
                        setVerifyNotice('');
                        const err = await onCheckVerification();
                        if (err) setVerifyNotice(err);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-breonneBlue hover:bg-spaceAngel disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-yorkPlum" />
                      <span>
                        {isSubmitting ? 'Comprobando...' : 'Ya verifiqué mi correo · Continuar'}
                      </span>
                    </button>
                  </div>
                </div>

                {verifyNotice && (
                  <p className="text-xs font-semibold text-spaceAngel bg-bridalWhite border border-tiffanyStone rounded-lg px-3 py-2">
                    {verifyNotice}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={async () => {
                      const err = await onResendVerification();
                      setVerifyNotice(
                        err ||
                          'Reenviamos el correo de verificación a tu bandeja de Gmail.',
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-breonneBlue/50 bg-bridalWhite hover:bg-yorkPlum/35 text-breonneBlue text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-moradoOscuro" />
                    <span>Reenviar correo</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onResetPendingRegistration}
                      className="text-xs font-semibold text-breonneBlue hover:underline cursor-pointer"
                    >
                      Usar otro correo o cambiar datos
                    </button>

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={async () => {
                        setVerifyNotice('');
                        const err = await onDeleteAccount();
                        if (err) setVerifyNotice(err);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer disabled:opacity-60"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar esta cuenta</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {accountDeletedNotice && (
                  <div className="mb-5 rounded-xl border border-calmDay bg-white/90 p-3.5 text-xs sm:text-sm text-spaceAngel flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-calmDay shrink-0 mt-0.5" />
                    <p>{accountDeletedNotice}</p>
                  </div>
                )}

                {verifiedRedirectEmail !== null && verifiedRedirectEmail !== undefined && (
                  <div className="mb-5 rounded-xl border border-calmDay bg-yorkPlum/30 p-3.5 text-xs sm:text-sm text-spaceAngel flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-calmDay shrink-0 mt-0.5" />
                    <p>
                      <strong>¡Tu correo quedó verificado!</strong> Ingresa tu clave personal abajo
                      (o continúa con Google) para abrir tu cuenta ya registrada.
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-yorkPlum/70 pb-4 mb-5">
                  <div>
                    <p className="text-xs font-semibold text-breonneBlue">
                      Registro de usuario
                    </p>
                    <h2 className="font-bold text-xl text-spaceAngel">
                      {authMode === 'register'
                        ? 'Crea tu cuenta para participar'
                        : 'Ingresa con tu cuenta'}
                    </h2>
                  </div>

                  <div className="inline-flex p-1 bg-white/85 border border-tiffanyStone/80 rounded-xl self-start">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setFormError('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        authMode === 'register'
                          ? 'bg-breonneBlue text-white'
                          : 'text-breonneBlue hover:text-spaceAngel'
                      }`}
                    >
                      Registrarme
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setFormError('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        authMode === 'login'
                          ? 'bg-breonneBlue text-white'
                          : 'text-breonneBlue hover:text-spaceAngel'
                      }`}
                    >
                      Ya tengo cuenta
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {authMode === 'register' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="reg-username"
                            className="block text-xs font-semibold text-spaceAngel mb-1"
                          >
                            Nombre de usuario
                          </label>
                          <input
                            id="reg-username"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Cómo deseas aparecer"
                            className="input-estilo text-sm"
                            required
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="reg-role"
                            className="block text-xs font-semibold text-spaceAngel mb-1"
                          >
                            Participación
                          </label>
                          <select
                            id="reg-role"
                            value={roleOption}
                            onChange={(e) => setRoleOption(e.target.value)}
                            className="input-estilo text-sm"
                          >
                            <option value="Estudiante UNELMLK">Estudiante UNELMLK</option>
                            <option value="Vecino / Líder Comunitario">
                              Vecino / Líder Comunitario
                            </option>
                            <option value="Docente">Docente</option>
                            <option value="Otro">Otro (visitante, especificar...)</option>
                          </select>

                          {roleOption === 'Otro' && (
                            <div className="mt-2.5 rounded-xl border border-tiffanyStone bg-white/75 p-3">
                              <label
                                htmlFor="reg-custom-role"
                                className="block text-xs font-semibold text-spaceAngel mb-1"
                              >
                                Escribe tu categoría o participación
                              </label>
                              <input
                                id="reg-custom-role"
                                type="text"
                                autoFocus
                                maxLength={60}
                                value={customRole}
                                onChange={(e) => setCustomRole(e.target.value)}
                                placeholder="Ej: Visitante, familiar, amigo..."
                                className="input-estilo text-sm bg-white"
                                required
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-email"
                        className="block text-xs font-semibold text-spaceAngel mb-1"
                      >
                        Correo electrónico (Gmail)
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tucorreo@gmail.com"
                        className="input-estilo text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-password"
                        className="block text-xs font-semibold text-spaceAngel mb-1"
                      >
                        Clave personal
                      </label>
                      <div className="relative">
                        <input
                          id="reg-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          className="input-estilo text-sm pr-10"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          aria-label={showPassword ? 'Ocultar clave' : 'Ver clave'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-moradoOscuro hover:text-spaceAngel cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {authMode === 'register' && (
                    <div className="pt-2 space-y-4">
                      {/* 25 Iconos disponibles para todos */}
                      <div>
                        <p className="text-xs font-semibold text-spaceAngel mb-2.5">
                          Elige tu icono de perfil (25 opciones) o sube tu propia imagen
                        </p>
                        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 mb-3">
                          {ALL_AVATARS.map((preset) => {
                            const selected = !customPhoto && avatarId === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                  setAvatarId(preset.id);
                                  setCustomPhoto(undefined);
                                }}
                                className={`flex items-center justify-center p-0.5 rounded-full transition-all cursor-pointer ${
                                  selected
                                    ? 'ring-3 ring-spaceAngel scale-110 bg-white'
                                    : 'opacity-85 hover:opacity-100 hover:scale-105'
                                }`}
                                title={preset.label}
                              >
                                <AvatarBadge avatarId={preset.id} size="md" />
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-breonneBlue/50 bg-white hover:bg-yorkPlum/35 text-spaceAngel text-xs font-semibold cursor-pointer transition-colors">
                            <Upload className="w-3.5 h-3.5 text-moradoOscuro" />
                            <span>Subir imagen de mi preferencia</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoUpload}
                              className="hidden"
                            />
                          </label>

                          {customPhoto && (
                            <div className="flex items-center gap-2">
                              <AvatarBadge customPhoto={customPhoto} name={name} size="sm" />
                              <span className="text-xs text-spaceAngel font-medium">
                                Imagen cargada
                              </span>
                              <button
                                type="button"
                                onClick={() => setCustomPhoto(undefined)}
                                className="text-xs text-red-600 hover:underline cursor-pointer"
                              >
                                Quitar
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {formError && (
                    <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {formError}
                    </p>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={async () => {
                        setFormError('');
                        const resolvedRole =
                          roleOption === 'Otro'
                            ? customRole.trim() || 'Visitante'
                            : roleOption;
                        const err = await onGoogleSignIn({
                          name: name.trim() || undefined,
                          role: resolvedRole,
                          avatarId,
                        });
                        if (err) setFormError(err);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-tiffanyStone bg-white hover:bg-yorkPlum/35 disabled:opacity-60 text-spaceAngel text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                        />
                      </svg>
                      <span>Continuar con Google</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-breonneBlue hover:bg-spaceAngel disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <span>
                        {isSubmitting
                          ? 'Procesando...'
                          : authMode === 'register'
                            ? 'Registrarme y verificar correo'
                            : 'Ingresar'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ================= ESTADO VERIFICADO ================= */}
        {isVerified && user && (
          <div className="max-w-2xl mx-auto space-y-5">
            <div className="relative overflow-hidden bg-gradient-to-br from-white/90 via-[#F7F6FC]/88 to-[#F2EDFA]/80 backdrop-blur-sm border border-[#D4D9EC] rounded-2xl p-6 sm:p-7 shadow-sm space-y-6">
              {/* Marca de agua del logo de Psicología Social en gris muy claro */}
              <img
                src={ASSETS.logoPsicologia}
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 sm:w-48 sm:h-48 object-contain grayscale brightness-[0.72] contrast-125 opacity-[0.16]"
              />

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <AvatarBadge
                    avatarId={user.avatarId}
                    customPhoto={user.customPhoto}
                    name={user.name}
                    size="lg"
                  />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-bold text-lg text-spaceAngel">¡Hola, {user.name}!</h2>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-moradoOscuro">
                        <CheckCircle2 className="w-4 h-4 text-calmDay" />
                        Correo verificado
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-breonneBlue mt-0.5">
                      {user.email} <span aria-hidden="true">·</span> {user.role}
                    </p>
                  </div>
                </div>
                {isAdmin && (
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-breonneBlue">
                      Comunidad registrada
                    </p>
                    <p className="text-xl font-extrabold text-spaceAngel tabular-nums flex items-center sm:justify-end gap-1.5">
                      <Users className="w-4 h-4 text-breonneBlue" />
                      <span>{registeredCount}</span>
                    </p>
                  </div>
                )}
              </div>

              <div className="relative z-10 pt-5 border-t border-[#DCE3F1] space-y-4">
                <p className="text-xs sm:text-sm text-spaceAngel/90 leading-relaxed">
                  Tu cuenta quedó verificada y conectada correctamente. Pulsa{' '}
                  <strong>Continuar</strong> para pasar a la siguiente página o usa el menú superior.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onContinue}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-breonneBlue hover:bg-spaceAngel text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span>Continuar</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={async () => {
                      setDeleteError('');
                      const err = await onDeleteAccount();
                      if (err) setDeleteError(err);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Eliminando...' : 'Eliminar cuenta'}</span>
                  </button>

                  {deleteError && (
                    <p className="w-full text-xs font-semibold text-red-600">{deleteError}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Panel de participantes registrados y estado de conexión (solo Admin) */}
            {isAdmin && (
              <div className="bg-white/90 backdrop-blur-sm border border-[#D4D9EC] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E4E9F4]">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-spaceAngel flex items-center gap-2">
                      <Users className="w-4 h-4 text-breonneBlue" />
                      <span>Participantes registrados y conexión</span>
                    </h3>
                    <p className="text-xs text-breonneBlue mt-0.5 tabular-nums">
                      {registeredMembers.length} en la lista ·{' '}
                      {
                        registeredMembers.filter(
                          (m) =>
                            m.isOnline &&
                            m.lastSeenAtMs > 0 &&
                            nowMs - m.lastSeenAtMs < ONLINE_THRESHOLD_MS,
                        ).length
                      }{' '}
                      en línea ahora
                    </p>
                  </div>

                  {registeredMembers.some((m) => m.uid !== user.id) && (
                    <div className="flex items-center gap-2">
                      {!confirmClearOthers ? (
                        <button
                          type="button"
                          disabled={adminBusy}
                          onClick={() => {
                            setAdminNotice('');
                            setConfirmClearOthers(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Limpiar registros de prueba</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                          <span className="text-[11px] font-semibold text-red-700">
                            ¿Eliminar a los demás registros?
                          </span>
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={async () => {
                              setAdminBusy(true);
                              setAdminNotice('');
                              try {
                                await onAdminClearOtherMembers();
                                setConfirmClearOthers(false);
                                setAdminNotice(
                                  'Registros anteriores eliminados de la lista y contador actualizado.',
                                );
                              } catch {
                                setAdminNotice('No se pudieron limpiar los registros.');
                              } finally {
                                setAdminBusy(false);
                              }
                            }}
                            className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {adminBusy ? 'Limpiando...' : 'Sí, limpiar'}
                          </button>
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() => setConfirmClearOthers(false)}
                            className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[11px] font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {adminNotice && (
                  <p className="text-xs font-medium text-spaceAngel bg-[#EEF4FB] border border-[#D4D9EC] rounded-lg px-3 py-2">
                    {adminNotice}
                  </p>
                )}

                {registeredMembers.length === 0 ? (
                  <p className="text-xs sm:text-sm text-breonneBlue py-2">
                    Aún no hay participantes registrados en la base de datos.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#ECEFF7]">
                    {registeredMembers.map((member) => {
                      const isSelf = member.uid === user.id;
                      const isConnected =
                        isSelf ||
                        (member.isOnline &&
                          member.lastSeenAtMs > 0 &&
                          nowMs - member.lastSeenAtMs < ONLINE_THRESHOLD_MS);

                      return (
                        <li
                          key={member.uid}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <AvatarBadge
                              avatarId={member.avatarId}
                              name={member.displayName}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-spaceAngel truncate">
                                {member.displayName}
                                {isSelf && (
                                  <span className="ml-1.5 text-[11px] font-semibold text-breonneBlue">
                                    (Tú · Admin)
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-breonneBlue truncate">{member.role}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                  isConnected ? 'text-emerald-700' : 'text-slate-500'
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    isConnected ? 'bg-emerald-500' : 'bg-slate-400'
                                  }`}
                                  aria-hidden="true"
                                />
                                {isConnected ? 'En línea' : 'Desconectado'}
                              </span>
                              {!isConnected && (
                                <p className="text-[10px] text-slate-400">
                                  {formatRelativeLastSeen(member.lastSeenAtMs, nowMs)}
                                </p>
                              )}
                            </div>

                            {!isSelf && (
                              <button
                                type="button"
                                disabled={adminBusy}
                                title="Eliminar registro del directorio"
                                aria-label={`Eliminar registro de ${member.displayName}`}
                                onClick={async () => {
                                  setAdminBusy(true);
                                  setAdminNotice('');
                                  try {
                                    await onAdminDeleteMember(member.uid);
                                  } catch {
                                    setAdminNotice('No se pudo eliminar ese registro.');
                                  } finally {
                                    setAdminBusy(false);
                                  }
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
