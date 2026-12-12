import { initializeApp } from 'firebase/app';
import {
  browserPopupRedirectResolver,
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  type UserCredential,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  increment,
  initializeFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type DocumentReference,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { ReactionType, UserProfile, WallComment } from './types';

const app = initializeApp(firebaseConfig);
let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(
    app,
    { experimentalAutoDetectLongPolling: true },
    firebaseConfig.firestoreDatabaseId,
  );
} catch {
  dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}
export const db = dbInstance;
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

let inFlightGooglePopup: Promise<UserCredential> | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const msg = reason instanceof Error ? reason.message : String(reason || '');
    if (msg.includes('Pending promise was never set')) {
      event.preventDefault();
    }
  });
}

export function signInWithGooglePopup(): Promise<UserCredential> {
  if (inFlightGooglePopup) {
    return inFlightGooglePopup;
  }
  const task = signInWithPopup(auth, googleProvider, browserPopupRedirectResolver).finally(() => {
    if (inFlightGooglePopup === task) {
      inFlightGooglePopup = null;
    }
  });
  inFlightGooglePopup = task;
  return task;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export class FirestoreOfflineError extends Error {
  constructor(message = 'No se pudo conectar temporalmente con Cloud Firestore.') {
    super(message);
    this.name = 'FirestoreOfflineError';
  }
}

export function isFirestoreOfflineError(error: unknown): boolean {
  if (error instanceof FirestoreOfflineError) return true;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error || '');
  const lower = msg.toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'firestore/unavailable' ||
    lower.includes('client is offline') ||
    lower.includes('could not reach cloud firestore') ||
    lower.includes('failed to get document because the client is offline')
  );
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getDocWithOfflineRetry(ref: DocumentReference) {
  try {
    return await getDoc(ref);
  } catch (err) {
    if (isFirestoreOfflineError(err)) {
      await waitMs(1000);
      return await getDoc(ref);
    }
    throw err;
  }
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'stats', 'community'));
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      await waitMs(1500);
      try {
        await getDocFromServer(doc(db, 'stats', 'community'));
        return;
      } catch (retryError) {
        if (isFirestoreOfflineError(retryError)) {
          console.warn(
            'Cloud Firestore connection delayed or offline; operating with local resilience.',
          );
          return;
        }
      }
    }
  }
}
testConnection();

const AVATAR_ID_PATTERN = /^(std|vip)-[0-9]{2}$/;
const VALID_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function sanitizeAvatarId(avatarId?: string): string {
  if (avatarId && AVATAR_ID_PATTERN.test(avatarId) && avatarId.length <= 40) {
    return avatarId;
  }
  return 'std-01';
}

function clampString(value: string | null | undefined, maxLen: number, fallback: string): string {
  const trimmed = (value || '').trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : fallback;
}

export async function loadFirebaseUserProfile(uid: string): Promise<UserProfile | null> {
  if (!VALID_ID_PATTERN.test(uid) || !auth.currentUser) return null;

  const publicPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  let publicSnap;
  try {
    publicSnap = await getDocWithOfflineRetry(doc(db, 'users', uid));
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new FirestoreOfflineError();
    }
    handleFirestoreError(error, OperationType.GET, publicPath);
  }

  if (!publicSnap.exists()) return null;

  let privateSnap;
  try {
    privateSnap = await getDocWithOfflineRetry(doc(db, 'users', uid, 'private', 'info'));
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new FirestoreOfflineError();
    }
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  const pub = publicSnap.data();
  const priv = privateSnap.exists() ? privateSnap.data() : undefined;

  return {
    id: uid,
    name: clampString(pub.displayName, 60, auth.currentUser.displayName || 'Participante'),
    email: clampString(priv?.email || auth.currentUser.email, 120, 'participante@gmail.com'),
    role: clampString(pub.role, 60, 'Estudiante UNELMLK'),
    avatarId: sanitizeAvatarId(pub.avatarId),
    emailVerified: Boolean(priv?.emailVerified ?? auth.currentUser.emailVerified),
  };
}

const inFlightProfileSyncs = new Map<string, Promise<UserProfile>>();

export async function syncFirebaseUserProfile(input: {
  uid: string;
  name: string;
  email: string;
  role: string;
  avatarId: string;
  emailVerified: boolean;
}): Promise<UserProfile> {
  if (!VALID_ID_PATTERN.test(input.uid)) {
    throw new Error('Identificador de usuario inválido.');
  }

  const pending = inFlightProfileSyncs.get(input.uid);
  if (pending) {
    return pending;
  }

  const task = runSyncFirebaseUserProfile(input).finally(() => {
    if (inFlightProfileSyncs.get(input.uid) === task) {
      inFlightProfileSyncs.delete(input.uid);
    }
  });
  inFlightProfileSyncs.set(input.uid, task);
  return task;
}

async function runSyncFirebaseUserProfile(input: {
  uid: string;
  name: string;
  email: string;
  role: string;
  avatarId: string;
  emailVerified: boolean;
}): Promise<UserProfile> {
  const safeName = clampString(input.name, 60, 'Participante');
  const safeEmail = clampString(input.email, 120, 'participante@gmail.com');
  const safeRole = clampString(input.role, 60, 'Estudiante UNELMLK');
  const safeAvatarId = sanitizeAvatarId(input.avatarId);

  const publicRef = doc(db, 'users', input.uid);
  const privateRef = doc(db, 'users', input.uid, 'private', 'info');
  const publicPath = `users/${input.uid}`;
  const privatePath = `users/${input.uid}/private/info`;

  let existingPublic;
  try {
    existingPublic = await getDocWithOfflineRetry(publicRef);
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new FirestoreOfflineError();
    }
    handleFirestoreError(error, OperationType.GET, publicPath);
  }

  if (!existingPublic.exists()) {
    const statsRef = doc(db, 'stats', 'community');
    let statsSnap;
    try {
      statsSnap = await getDoc(statsRef);
    } catch {
      statsSnap = null;
    }

    const publicPayload = {
      uid: input.uid,
      displayName: safeName,
      role: safeRole,
      avatarId: safeAvatarId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const privatePayload = {
      uid: input.uid,
      email: safeEmail,
      emailVerified: Boolean(input.emailVerified),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(publicRef, publicPayload);
      batch.set(privateRef, privatePayload);
      if (input.emailVerified) {
        if (statsSnap && statsSnap.exists()) {
          batch.update(statsRef, {
            registeredCount: increment(1),
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(statsRef, {
            registeredCount: 1,
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
    } catch (batchErr) {
      if (isFirestoreOfflineError(batchErr)) {
        throw new FirestoreOfflineError();
      }
      const recheckPublic = await getDoc(publicRef).catch(() => null);
      if (!recheckPublic || !recheckPublic.exists()) {
        try {
          await setDoc(publicRef, publicPayload);
        } catch (error) {
          if (isFirestoreOfflineError(error)) {
            throw new FirestoreOfflineError();
          }
          handleFirestoreError(error, OperationType.CREATE, publicPath);
        }
      }
      const recheckPrivate = await getDoc(privateRef).catch(() => null);
      if (!recheckPrivate || !recheckPrivate.exists()) {
        try {
          await setDoc(privateRef, privatePayload);
        } catch (error) {
          if (isFirestoreOfflineError(error)) {
            throw new FirestoreOfflineError();
          }
          handleFirestoreError(error, OperationType.CREATE, privatePath);
        }
      }
    }

    return {
      id: input.uid,
      name: safeName,
      email: safeEmail,
      role: safeRole,
      avatarId: safeAvatarId,
      emailVerified: Boolean(input.emailVerified),
    };
  }

  const loaded = await loadFirebaseUserProfile(input.uid);
  return (
    loaded || {
      id: input.uid,
      name: safeName,
      email: safeEmail,
      role: safeRole,
      avatarId: safeAvatarId,
      emailVerified: Boolean(input.emailVerified),
    }
  );
}

export async function updateFirebaseAvatar(uid: string, avatarId: string): Promise<string> {
  const safeAvatarId = sanitizeAvatarId(avatarId);
  const publicPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      avatarId: safeAvatarId,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      return safeAvatarId;
    }
    handleFirestoreError(error, OperationType.UPDATE, publicPath);
  }
  return safeAvatarId;
}

export async function deleteFirebaseUserAccount(): Promise<void> {
  const current = auth.currentUser;
  if (!current) return;

  const uid = current.uid;
  if (current.emailVerified && VALID_ID_PATTERN.test(uid)) {
    const publicRef = doc(db, 'users', uid);
    const privateRef = doc(db, 'users', uid, 'private', 'info');
    const statsRef = doc(db, 'stats', 'community');
    try {
      await current.getIdToken(true);
      const [publicSnap, statsSnap] = await Promise.all([getDoc(publicRef), getDoc(statsRef)]);
      const batch = writeBatch(db);
      batch.delete(privateRef);
      batch.delete(publicRef);
      if (publicSnap.exists() && statsSnap.exists()) {
        const cur = statsSnap.data()?.registeredCount;
        const nextCount = typeof cur === 'number' && cur > 0 ? cur - 1 : 0;
        batch.update(statsRef, {
          registeredCount: nextCount,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        try {
          await deleteDoc(privateRef);
          await deleteDoc(publicRef);
        } catch (innerErr) {
          handleFirestoreError(innerErr, OperationType.DELETE, `users/${uid}`);
        }
      }
    }
  }

  await deleteUser(current);
}

export async function fetchRegisteredCount(): Promise<number> {
  try {
    const snap = await getDoc(doc(db, 'stats', 'community'));
    if (!snap.exists()) return 0;
    const val = snap.data()?.registeredCount;
    return typeof val === 'number' && val >= 0 ? val : 0;
  } catch {
    return 0;
  }
}

function sanitizeReactionsMap(raw: unknown): Record<string, ReactionType> {
  const result: Record<string, ReactionType> = {};
  if (!raw || typeof raw !== 'object') return result;
  for (const [uid, val] of Object.entries(raw as Record<string, unknown>)) {
    if (
      VALID_ID_PATTERN.test(uid) &&
      (val === 'love' || val === 'dislike' || val === 'sad')
    ) {
      result[uid] = val;
    }
  }
  return result;
}

export function subscribeToWallComments(
  onData: (comments: WallComment[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const commentsRef = collection(db, 'comments');
  const q = query(commentsRef, orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: WallComment[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        const ts = d.createdAt;
        const createdAtMs =
          ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now();
        const rawParent = typeof d.parentId === 'string' ? d.parentId.trim() : '';
        const parentId = VALID_ID_PATTERN.test(rawParent) ? rawParent : '';
        return {
          id: snap.id,
          authorUid: String(d.authorUid || ''),
          authorName: clampString(d.authorName, 60, 'Participante'),
          authorRole: clampString(d.authorRole, 60, 'Comunidad'),
          avatarId: sanitizeAvatarId(d.avatarId),
          parentId,
          message: clampString(d.message, 500, ''),
          reactions: sanitizeReactionsMap(d.reactions),
          createdAtMs,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
        return;
      }
      handleFirestoreError(error, OperationType.LIST, 'comments');
    },
  );
}

export async function postWallComment(input: {
  authorName: string;
  authorRole: string;
  avatarId: string;
  parentId?: string;
  message: string;
}): Promise<void> {
  const current = auth.currentUser;
  if (!current || !current.emailVerified || !VALID_ID_PATTERN.test(current.uid)) {
    throw new Error('Debes verificar tu correo para publicar mensajes.');
  }

  const cleanMessage = input.message.trim().slice(0, 500);
  if (!cleanMessage) {
    throw new Error('Escribe un mensaje antes de publicar.');
  }

  const cleanParentId =
    input.parentId && VALID_ID_PATTERN.test(input.parentId) ? input.parentId : '';

  const newDocRef = doc(collection(db, 'comments'));
  try {
    await setDoc(newDocRef, {
      authorUid: current.uid,
      authorName: clampString(input.authorName, 60, 'Participante'),
      authorRole: clampString(input.authorRole, 60, 'Comunidad'),
      avatarId: sanitizeAvatarId(input.avatarId),
      parentId: cleanParentId,
      message: cleanMessage,
      reactions: {},
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `comments/${newDocRef.id}`);
  }
}

export async function toggleCommentReaction(
  commentId: string,
  reaction: ReactionType | null,
): Promise<void> {
  const current = auth.currentUser;
  if (
    !current ||
    !current.emailVerified ||
    !VALID_ID_PATTERN.test(current.uid) ||
    !VALID_ID_PATTERN.test(commentId)
  ) {
    throw new Error('Debes verificar tu correo para reaccionar.');
  }

  const path = `comments/${commentId}`;
  try {
    await updateDoc(doc(db, 'comments', commentId), {
      [`reactions.${current.uid}`]: reaction ?? deleteField(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWallComment(commentId: string): Promise<void> {
  if (!VALID_ID_PATTERN.test(commentId) || !auth.currentUser) return;
  const path = `comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function getFirebaseAuthErrorMessage(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este correo ya está registrado. Cambia a «Ya tengo cuenta» para ingresar (o para eliminarlo si es una cuenta de prueba).';
    case 'auth/weak-password':
      return 'La clave debe tener al menos 6 caracteres.';
    case 'auth/invalid-email':
      return 'Ingresa un correo electrónico válido.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o clave incorrectos.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos seguidos. Espera un momento antes de volver a intentar.';
    case 'auth/popup-closed-by-user':
      return 'Se cerró la ventana de Google antes de completar el acceso.';
    case 'auth/cancelled-popup-request':
      return 'Ya hay una ventana de acceso con Google abierta. Complétala o intenta de nuevo.';
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana emergente de Google. Permite las ventanas emergentes e intenta de nuevo.';
    case 'auth/web-storage-unsupported':
      return 'Tu navegador bloquea el almacenamiento necesario para iniciar sesión con Google en esta vista.';
    case 'auth/unauthorized-domain':
      return 'Este dominio aún no está autorizado en Firebase Authentication.';
    case 'auth/requires-recent-login':
      return 'Por seguridad, cierra sesión e ingresa de nuevo con ese correo para poder eliminarlo.';
    case 'auth/operation-not-allowed':
      return 'El método de correo y contraseña no está habilitado en Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Error de conexión temporal. Verifica tu internet e intenta de nuevo.';
    default:
      return 'No se pudo completar la autenticación con Firebase. Intenta de nuevo.';
  }
}
