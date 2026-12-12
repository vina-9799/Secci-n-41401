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
  auth,
  deleteFirebaseUserAccount,
  fetchRegisteredCount,
  getFirebaseAuthErrorMessage,
  isFirestoreOfflineError,
  loadFirebaseUserProfile,
  signInWithGooglePopup,
  syncFirebaseUserProfile,
  updateFirebaseAvatar,
} from './firebase';
import type {
  NotificationItem,
  PageId,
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
import { PlanIntervencionSection } from './components/PlanIntervencionSection';
import { ComentariosSection } from './components/ComentariosSection';
import { PhotoModal } from './components/Modals';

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
  const manualAuthActiveRef = useRef<boolean>(false);
  const inFlightSessionRef = useRef<Map<string, Promise<UserProfile>>>(new Map());
  const offlineSyncCleanupRef = useRef<(() => void) | null>(null);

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
        void fetchRegisteredCount().then(setRegisteredCount);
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
        void fetchRegisteredCount().then(setRegisteredCount);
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

    void fetchRegisteredCount().then(setRegisteredCount);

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
          });
        }
      } catch (err) {
        if (!isFirestoreOfflineError(err)) {
          console.error('Error checking Firebase auth state:', err);
        }
      }
    });

    return () => {
      unsubscribe();
      offlineSyncCleanupRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        clearPendingDraft(auth.currentUser.uid);
        await signOut(auth);
      }
    } catch {
      // ignore
    }
    setVerifiedRedirectEmail(null);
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
      setUser(null);
      setNotifications([]);
      void fetchRegisteredCount().then(setRegisteredCount);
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

  const handleUpdateAvatar = async (avatarId: string, customPhoto?: string) => {
    if (!user) return;
    if (auth.currentUser && user.id === auth.currentUser.uid) {
      const savedId = await updateFirebaseAvatar(auth.currentUser.uid, avatarId);
      setUser({ ...user, avatarId: savedId, customPhoto });
    }
  };

  const isVerified = Boolean(user && user.emailVerified);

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
        onLogout={handleResetPendingRegistration}
      />

      <main className="flex-1">
        {(!isVerified || activePage === 'portada') && (
          <PortadaSection
            user={user}
            vipAvailability={vipAvailability}
            registeredCount={registeredCount}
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
            onContinue={() => navigateTo('plan')}
          />
        )}
        {isVerified && activePage === 'plan' && (
          <PlanIntervencionSection
            onBack={() => navigateTo('documento1')}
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

      <footer className="relative z-10 border-t border-calmDay/30 bg-spaceAngel py-6 px-4 md:px-8 mt-auto">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white text-center md:text-left">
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
    </div>
  );
}
