import { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  adminClearOtherMemberRecords,
  adminDeleteMemberRecord,
  auth,
  deleteFirebaseUserAccount,
  detectAuthProvider,
  getFirebaseAuthErrorMessage,
  isAdminEmail,
  isFirestoreOfflineError,
  loadFirebaseUserProfile,
  signInWithGooglePopup,
  subscribeToRegisteredCount,
  subscribeToRegisteredMembers,
  syncFirebaseUserProfile,
  updateFirebaseAvatar,
  updateFirebaseDisplayName,
  updateUserPresence,
} from './firebase';
import type {
  NotificationItem,
  PageId,
  RegisteredMemberInfo,
  UserProfile,
  UserRole,
  VipAvailability,
} from './types';
import { FloatingMotifs } from './components/FloatingMotifs';
import { Navbar } from './components/Navbar';
import { PortadaSection } from './components/PortadaSection';
import { ConocenosSection } from './components/ConocenosSection';
import { InformacionSection } from './components/InformacionSection';
import { Documento1Section } from './components/Documento1Section';
import { HistoriaMirandaSection } from './components/HistoriaMirandaSection';
import { PlanIntervencionSection } from './components/PlanIntervencionSection';
import { ComentariosSection } from './components/ComentariosSection';
import { AccountModal, PhotoModal } from './components/Modals';
import {
  FooterCommunityBanner,
  OfflineAuraIllustration,
} from './components/WatermarkIllustrations';

const DEFAULT_VIP: VipAvailability = {
  showVipSection: true,
  availableVipIds: ['vip-01', 'vip-02', 'vip-03', 'vip-04', 'vip-05'],
  totalRegistered: 0,
  remainingFirstFiveSlots: 5,
};

interface PendingDraft {
  name: string;
  role: string;
  avatarId: string;
  customPhoto?: string;
}

function getDraftKey(uid: string): string {
  return `latiama_pending_${uid}`;
}

function readPendingDraft(uid: string): PendingDraft | null {
  try {
    const raw = localStorage.getItem(getDraftKey(uid));
    if (!raw) return null;
    return JSON.parse(raw) as PendingDraft;
  } catch {
    return null;
  }
}

function savePendingDraft(uid: string, draft: PendingDraft): void {
  try {
    localStorage.setItem(getDraftKey(uid), JSON.stringify(draft));
  } catch {
    // ignore storage quota errors
  }
}

function clearPendingDraft(uid: string): void {
  try {
    localStorage.removeItem(getDraftKey(uid));
  } catch {
    // ignore
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('portada');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [vipAvailability, setVipAvailability] = useState<VipAvailability>(DEFAULT_VIP);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verifiedRedirectEmail, setVerifiedRedirectEmail] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verificado') === '1') {
      return params.get('correo') || '';
    }
    return null;
  });
  const [accountDeletedNotice, setAccountDeletedNotice] = useState<string | null>(null);
  const [registeredCount, setRegisteredCount] = useState<number>(0);
  const [registeredMembers, setRegisteredMembers] = useState<RegisteredMemberInfo[]>([]);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const manualAuthActiveRef = useRef<boolean>(false);
  const inFlightSessionRef = useRef<Map<string, Promise<UserProfile>>>(new Map());
  const offlineSyncCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    window.scrollTo(0, 0);
  };

  const triggerWelcomeNotification = (displayName: string) => {
    setNotifications([
      {
        id: `n-welcome-${Date.now()}`,
        title: `¡Hola, ${displayName}!`,
        detail:
          '¡Hola, bienvenido/a a La Tiama: sector I! Tu correo ha sido verificado correctamente.',
        time: 'Ahora',
        read: false,
      },
    ]);
  };

  const scheduleBackgroundFirestoreSync = (
    fbUser: FirebaseUser,
    override?: Partial<PendingDraft>,
  ) => {
    offlineSyncCleanupRef.current?.();

    let settled = false;
    const attemptSync = async () => {
      if (settled || !auth.currentUser || auth.currentUser.uid !== fbUser.uid) return;
      try {
        const draft = readPendingDraft(fbUser.uid);
        const existingProfile = await loadFirebaseUserProfile(fbUser.uid);
        const synced =
          existingProfile ||
          (await syncFirebaseUserProfile({
            uid: fbUser.uid,
            name: override?.name || draft?.name || fbUser.displayName || 'Participante',
            email: fbUser.email || 'participante@gmail.com',
            role: override?.role || draft?.role || 'Estudiante UNELMLK',
            avatarId: override?.avatarId || draft?.avatarId || 'std-01',
            emailVerified: true,
          }));
        settled = true;
        offlineSyncCleanupRef.current?.();
        clearPendingDraft(fbUser.uid);
        setUser((prev) => ({
          ...synced,
          emailVerified: true,
          customPhoto: override?.customPhoto ?? draft?.customPhoto ?? prev?.customPhoto,
        }));
      } catch {
        // Still offline; will retry when browser signals online
      }
    };

    const handleOnline = () => {
      void attemptSync();
    };
    const timerId = window.setTimeout(() => {
      void attemptSync();
    }, 5000);
    window.addEventListener('online', handleOnline);

    offlineSyncCleanupRef.current = () => {
      window.clearTimeout(timerId);
      window.removeEventListener('online', handleOnline);
      offlineSyncCleanupRef.current = null;
    };
  };

  const completeVerifiedFirebaseSession = async (
    fbUser: FirebaseUser,
    override?: Partial<PendingDraft>,
  ): Promise<UserProfile> => {
    const existingPromise = inFlightSessionRef.current.get(fbUser.uid);
    if (existingPromise) {
      return existingPromise;
    }

    const task = (async () => {
      try {
        await fbUser.getIdToken(true);
      } catch {
        await fbUser.getIdToken(false).catch(() => undefined);
      }

      const draft = readPendingDraft(fbUser.uid);

      try {
        const existingProfile = await loadFirebaseUserProfile(fbUser.uid);
        if (existingProfile) {
          clearPendingDraft(fbUser.uid);
          const merged: UserProfile = {
            ...existingProfile,
            emailVerified: true,
            customPhoto: override?.customPhoto ?? draft?.customPhoto ?? existingProfile.customPhoto,
          };
          setUser(merged);
          triggerWelcomeNotification(merged.name);
          return merged;
        }

        const synced = await syncFirebaseUserProfile({
          uid: fbUser.uid,
          name: override?.name || draft?.name || fbUser.displayName || 'Participante',
          email: fbUser.email || 'participante@gmail.com',
          role: override?.role || draft?.role || 'Estudiante UNELMLK',
          avatarId: override?.avatarId || draft?.avatarId || 'std-01',
          emailVerified: true,
        });

        const finalProfile: UserProfile = {
          ...synced,
          customPhoto: override?.customPhoto ?? draft?.customPhoto,
        };
        clearPendingDraft(fbUser.uid);
        setUser(finalProfile);
        triggerWelcomeNotification(finalProfile.name);
        return finalProfile;
      } catch (err) {
        if (!isFirestoreOfflineError(err)) {
          throw err;
        }
        const fallbackRole =
          (override?.role as UserRole | undefined) ||
          (draft?.role as UserRole | undefined) ||
          'Estudiante UNELMLK';
        const fallbackProfile: UserProfile = {
          id: fbUser.uid,
          name: override?.name || draft?.name || fbUser.displayName || 'Participante',
          email: fbUser.email || 'participante@gmail.com',
          role: fallbackRole,
          avatarId: override?.avatarId || draft?.avatarId || 'std-01',
          customPhoto: override?.customPhoto ?? draft?.customPhoto,
          emailVerified: true,
          authProvider: detectAuthProvider(fbUser),
        };
        setUser(fallbackProfile);
        triggerWelcomeNotification(fallbackProfile.name);
        scheduleBackgroundFirestoreSync(fbUser, override);
        return fallbackProfile;
      }
    })().finally(() => {
      if (inFlightSessionRef.current.get(fbUser.uid) === task) {
        inFlightSessionRef.current.delete(fbUser.uid);
      }
    });

    inFlightSessionRef.current.set(fbUser.uid, task);
    return task;
  };

  useEffect(() => {
    fetch('/api/avatars/availability')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setVipAvailability(data);
      })
      .catch(() => {
        // fallback to DEFAULT_VIP
      });

    if (window.location.search.includes('verificado=1')) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser || manualAuthActiveRef.current) return;
      try {
        try {
          await fbUser.reload();
        } catch (reloadErr) {
          const code =
            typeof reloadErr === 'object' && reloadErr !== null && 'code' in reloadErr
              ? String((reloadErr as { code?: unknown }).code || '')
              : '';
          if (
            code === 'auth/user-not-found' ||
            code === 'auth/user-token-expired' ||
            code === 'auth/invalid-user-token' ||
            code === 'auth/user-disabled'
          ) {
            clearPendingDraft(fbUser.uid);
            await signOut(auth).catch(() => undefined);
            setUser(null);
            setRegisteredMembers([]);
            return;
          }
          if (code !== 'auth/network-request-failed') {
            throw reloadErr;
          }
        }
        if (manualAuthActiveRef.current) return;
        if (fbUser.emailVerified) {
          setVerifiedRedirectEmail(null);
          await completeVerifiedFirebaseSession(fbUser);
        } else {
          const draft = readPendingDraft(fbUser.uid);
          setUser({
            id: fbUser.uid,
            name: draft?.name || fbUser.displayName || 'Participante',
            email: fbUser.email || '',
            role: draft?.role || 'Estudiante UNELMLK',
            avatarId: draft?.avatarId || 'std-01',
            customPhoto: draft?.customPhoto,
            emailVerified: false,
            authProvider: detectAuthProvider(fbUser),
          });
        }
      } catch (err) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code || '')
            : '';
        if (
          code === 'auth/user-not-found' ||
          code === 'auth/user-token-expired' ||
          code === 'auth/invalid-user-token' ||
          code === 'auth/user-disabled'
        ) {
          clearPendingDraft(fbUser.uid);
          await signOut(auth).catch(() => undefined);
          setUser(null);
          setRegisteredMembers([]);
          return;
        }
        if (!isFirestoreOfflineError(err)) {
          // Avoid noisy error overlays on transient auth/network states
        }
      }
    });

    return () => {
      unsubscribe();
      offlineSyncCleanupRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Online/Offline presence updates for verified users
  useEffect(() => {
    const uid = user?.id;
    if (!uid || !user?.emailVerified) return;

    void updateUserPresence(uid, document.visibilityState !== 'hidden');

    const handleVisibility = () => {
      void updateUserPresence(uid, document.visibilityState === 'visible');
    };
    const handlePageHide = () => {
      void updateUserPresence(uid, false);
    };
    const heartbeatId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void updateUserPresence(uid, true);
      }
    }, 120_000);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearInterval(heartbeatId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [user?.id, user?.emailVerified]);

  // Live registered members directory & count ONLY for verified admin accounts
  useEffect(() => {
    if (!user?.id || !user?.emailVerified || !isAdminEmail(user.email)) {
      setRegisteredMembers([]);
      setRegisteredCount(0);
      return;
    }

    const unsubCount = subscribeToRegisteredCount(setRegisteredCount);
    const unsubMembers = subscribeToRegisteredMembers(
      setRegisteredMembers,
      () => setRegisteredMembers([]),
    );
    return () => {
      unsubCount();
      unsubMembers();
    };
  }, [user?.id, user?.email, user?.emailVerified]);

  // Re-check Firebase Auth verification automatically when user clicks link on Gmail tab/device
  useEffect(() => {
    if (!user || user.emailVerified) return;

    const checkAuthEmailVerified = async () => {
      const current = auth.currentUser;
      if (!current) return;
      try {
        await current.reload();
        if (current.emailVerified) {
          setVerifiedRedirectEmail(null);
          await completeVerifiedFirebaseSession(current);
        }
      } catch {
        // ignore background check error
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      void checkAuthEmailVerified();
    };

    const pollId = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        void checkAuthEmailVerified();
      }
    }, 3000);

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.clearInterval(pollId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.emailVerified]);

  const handleRegister = async (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    avatarId: string;
    customPhoto?: string;
  }): Promise<string | null> => {
    setAccountDeletedNotice(null);
    setIsSubmitting(true);
    manualAuthActiveRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, payload.email, payload.password);
      await updateProfile(cred.user, { displayName: payload.name });

      savePendingDraft(cred.user.uid, {
        name: payload.name,
        role: payload.role,
        avatarId: payload.avatarId,
        customPhoto: payload.customPhoto,
      });

      const continueUrl = new URL(window.location.origin + window.location.pathname);
      continueUrl.searchParams.set('verificado', '1');
      continueUrl.searchParams.set('correo', payload.email);

      await sendEmailVerification(cred.user, {
        url: continueUrl.toString(),
      });

      setUser({
        id: cred.user.uid,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        avatarId: payload.avatarId,
        customPhoto: payload.customPhoto,
        emailVerified: false,
        authProvider: 'password',
      });
      return null;
    } catch (err) {
      return getFirebaseAuthErrorMessage(err);
    } finally {
      manualAuthActiveRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleLogin = async (email: string, password: string): Promise<string | null> => {
    setAccountDeletedNotice(null);
    setIsSubmitting(true);
    manualAuthActiveRef.current = true;
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await cred.user.reload();

      if (cred.user.emailVerified) {
        await completeVerifiedFirebaseSession(cred.user);
      } else {
        const draft = readPendingDraft(cred.user.uid);
        setUser({
          id: cred.user.uid,
          name: draft?.name || cred.user.displayName || 'Participante',
          email: cred.user.email || email,
          role: draft?.role || 'Estudiante UNELMLK',
          avatarId: draft?.avatarId || 'std-01',
          customPhoto: draft?.customPhoto,
          emailVerified: false,
          authProvider: detectAuthProvider(cred.user),
        });
      }
      return null;
    } catch (err) {
      return getFirebaseAuthErrorMessage(err);
    } finally {
      manualAuthActiveRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async (preferred: {
    name?: string;
    role: string;
    avatarId: string;
  }): Promise<string | null> => {
    if (manualAuthActiveRef.current) return null;
    setAccountDeletedNotice(null);
    setIsSubmitting(true);
    manualAuthActiveRef.current = true;
    try {
      const cred = await signInWithGooglePopup();
      await completeVerifiedFirebaseSession(cred.user, preferred);
      return null;
    } catch (err) {
      return getFirebaseAuthErrorMessage(err);
    } finally {
      manualAuthActiveRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async (): Promise<string | null> => {
    const current = auth.currentUser;
    if (!current) return 'Sesión no disponible. Inicia sesión de nuevo.';
    try {
      const continueUrl = new URL(window.location.origin + window.location.pathname);
      continueUrl.searchParams.set('verificado', '1');
      if (current.email) continueUrl.searchParams.set('correo', current.email);
      await sendEmailVerification(current, {
        url: continueUrl.toString(),
      });
      return null;
    } catch (err) {
      return getFirebaseAuthErrorMessage(err);
    }
  };

  const handleCheckVerification = async (): Promise<string | null> => {
    const current = auth.currentUser;
    if (!current) return 'Vuelve a iniciar sesión para comprobar tu correo.';
    setIsSubmitting(true);
    manualAuthActiveRef.current = true;
    try {
      await current.reload();
      if (current.emailVerified) {
        await completeVerifiedFirebaseSession(current);
        return null;
      }
      return 'Tu correo aún aparece sin verificar. Abre el correo de verificación en Gmail (revisa también Spam) y presiona el enlace.';
    } catch (err) {
      return getFirebaseAuthErrorMessage(err);
    } finally {
      manualAuthActiveRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResetPendingRegistration = async () => {
    try {
      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        if (auth.currentUser.emailVerified) {
          await updateUserPresence(uid, false).catch(() => undefined);
        }
        clearPendingDraft(uid);
        await signOut(auth);
      }
    } catch {
      // ignore
    }
    setVerifiedRedirectEmail(null);
    setRegisteredMembers([]);
    setUser(null);
    setNotifications([]);
    navigateTo('portada');
  };

  const handleDeleteAccount = async (): Promise<string | null> => {
    setIsSubmitting(true);
    manualAuthActiveRef.current = true;
    try {
      const uid = auth.currentUser?.uid;
      await deleteFirebaseUserAccount();
      if (uid) clearPendingDraft(uid);
      await signOut(auth).catch(() => {});
      setVerifiedRedirectEmail(null);
      setRegisteredMembers([]);
      setUser(null);
      setNotifications([]);
      setAccountDeletedNotice(
        'La cuenta quedó eliminada automáticamente. Ya puedes registrar ese correo de nuevo.',
      );
      navigateTo('portada');
      return null;
    } catch (err) {
      return getFirebaseAuthErrorMessage(err);
    } finally {
      manualAuthActiveRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleAdminDeleteMember = async (targetUid: string): Promise<void> => {
    const nextCount = await adminDeleteMemberRecord(targetUid);
    setRegisteredCount(nextCount);
  };

  const handleAdminClearOtherMembers = async (): Promise<void> => {
    const nextCount = await adminClearOtherMemberRecords(user?.id);
    setRegisteredCount(nextCount);
  };

  const handleUpdateAvatar = async (avatarId: string, customPhoto?: string) => {
    if (!user) return;
    if (auth.currentUser && user.id === auth.currentUser.uid) {
      const savedId = await updateFirebaseAvatar(auth.currentUser.uid, avatarId);
      setUser({ ...user, avatarId: savedId, customPhoto });
    }
  };

  const handleUpdateDisplayName = async (newName: string): Promise<string | null> => {
    if (!user?.id || !auth.currentUser || auth.currentUser.uid !== user.id) {
      return 'Debes iniciar sesión para modificar tu nombre de usuario.';
    }
    try {
      const result = await updateFirebaseDisplayName(user.id, newName);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              name: result.name,
              nameUpdatedAtMs: result.nameUpdatedAtMs,
            }
          : prev,
      );
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'No se pudo actualizar tu nombre de usuario.';
    }
  };

  const isVerified = Boolean(user && user.emailVerified);

  if (isOffline) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 text-center text-spaceAngel relative">
        <div className="max-w-sm w-full space-y-5">
          <OfflineAuraIllustration />
          <div className="space-y-2">
            <h1
              className="text-2xl sm:text-3xl text-spaceAngel"
              style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
            >
              Sin conexión a internet
            </h1>
            <p className="text-sm text-breonneBlue leading-relaxed">
              La página no pudo cargar en este momento. Verifica tu conexión para continuar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (navigator.onLine) {
                setIsOffline(false);
              } else {
                window.location.reload();
              }
            }}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-spaceAngel hover:bg-breonneBlue text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            Reintentar conexión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-breonneBlue relative">
      <FloatingMotifs />

      <Navbar
        activePage={activePage}
        onNavigate={(page) => isVerified && navigateTo(page)}
        user={user}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onOpenPhotoModal={() => setPhotoModalOpen(true)}
        onOpenAccountModal={() => setAccountModalOpen(true)}
        onLogout={handleResetPendingRegistration}
      />

      <main className="flex-1">
        {(!isVerified || activePage === 'portada') && (
          <PortadaSection
            user={user}
            vipAvailability={vipAvailability}
            registeredCount={registeredCount}
            registeredMembers={registeredMembers}
            isAdmin={Boolean(user?.emailVerified && isAdminEmail(user.email))}
            isSubmitting={isSubmitting}
            verifiedRedirectEmail={verifiedRedirectEmail}
            accountDeletedNotice={accountDeletedNotice}
            onRegister={handleRegister}
            onLogin={handleLogin}
            onGoogleSignIn={handleGoogleSignIn}
            onResendVerification={handleResendVerification}
            onCheckVerification={handleCheckVerification}
            onResetPendingRegistration={handleResetPendingRegistration}
            onDeleteAccount={handleDeleteAccount}
            onAdminDeleteMember={handleAdminDeleteMember}
            onAdminClearOtherMembers={handleAdminClearOtherMembers}
            onContinue={() => navigateTo('informacion')}
          />
        )}
        {isVerified && activePage === 'informacion' && (
          <InformacionSection
            onBack={() => navigateTo('portada')}
            onContinue={() => navigateTo('documento1')}
          />
        )}
        {isVerified && activePage === 'documento1' && (
          <Documento1Section
            onBack={() => navigateTo('informacion')}
            onContinue={() => navigateTo('historiaMiranda')}
          />
        )}
        {isVerified && activePage === 'historiaMiranda' && (
          <HistoriaMirandaSection
            onBack={() => navigateTo('documento1')}
            onContinue={() => navigateTo('plan')}
          />
        )}
        {isVerified && activePage === 'plan' && (
          <PlanIntervencionSection
            onBack={() => navigateTo('historiaMiranda')}
            onContinue={() => navigateTo('conocenos')}
          />
        )}
        {isVerified && activePage === 'conocenos' && (
          <ConocenosSection
            onBack={() => navigateTo('plan')}
            onContinue={() => navigateTo('comentarios')}
          />
        )}
        {isVerified && activePage === 'comentarios' && (
          <ComentariosSection
            user={user}
            onBack={() => navigateTo('conocenos')}
            onGoHome={() => navigateTo('portada')}
          />
        )}
      </main>

      <footer className="relative z-10 overflow-hidden border-t border-calmDay/30 bg-spaceAngel py-6 px-4 md:px-8 mt-auto">
        <FooterCommunityBanner />
        <div className="relative z-10 max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white text-center md:text-left">
          <div className="flex flex-col items-center md:items-start gap-1">
            <a
              href="mailto:seccion41401psicologiasocial@gmail.com"
              className="text-white hover:text-yorkPlum underline-offset-2 hover:underline transition-colors"
            >
              Contacto: seccion41401psicologiasocial@gmail.com
            </a>
            <p className="font-medium text-white">Proyecto Sociointegrador</p>
          </div>
          <p className="text-white">
            © 2026 Sección 41401 · Todos los derechos reservados · Uso informativo y comunitario
          </p>
        </div>
      </footer>

      <PhotoModal
        open={photoModalOpen}
        user={user}
        vipAvailability={vipAvailability}
        onClose={() => setPhotoModalOpen(false)}
        onUpdateAvatar={handleUpdateAvatar}
      />

      <AccountModal
        open={accountModalOpen}
        user={user}
        onClose={() => setAccountModalOpen(false)}
        onOpenPhotoModal={() => setPhotoModalOpen(true)}
        onUpdateDisplayName={handleUpdateDisplayName}
        onLogout={handleResetPendingRegistration}
      />
    </div>
  );
}
