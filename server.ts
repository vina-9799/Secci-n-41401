import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  avatarId: string;
  customPhoto?: string;
  emailVerified: boolean;
  verificationToken?: string;
  registrationOrder: number;
  createdAt: string;
}

const VIP_AVATAR_IDS = ['vip-01', 'vip-02', 'vip-03', 'vip-04', 'vip-05'];
const REDESIGN_KEEP_VIP_OPEN = true;

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), '.data');
const USERS_FILE = path.resolve(DATA_DIR, 'users.json');
const SESSION_COOKIE = 'latiama_session';

const sessions = new Map<string, string>();

function ensureDataFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, '[]', 'utf8');
  }
}

function readUsers(): StoredUser[] {
  try {
    ensureDataFile();
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]): void {
  ensureDataFile();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function getVipAvailability(users: StoredUser[], currentUserId?: string) {
  if (REDESIGN_KEEP_VIP_OPEN) {
    return {
      showVipSection: true,
      availableVipIds: [...VIP_AVATAR_IDS],
      totalRegistered: users.length,
      remainingFirstFiveSlots: 5,
    };
  }

  const claimedByOthers = new Set(
    users
      .filter((u) => u.id !== currentUserId && VIP_AVATAR_IDS.includes(u.avatarId))
      .map((u) => u.avatarId),
  );
  const userObj = currentUserId ? users.find((u) => u.id === currentUserId) : undefined;
  const isFirstFiveSlot = userObj ? userObj.registrationOrder <= 5 : users.length < 5;

  const availableVipIds = isFirstFiveSlot
    ? VIP_AVATAR_IDS.filter((id) => !claimedByOthers.has(id))
    : [];

  return {
    showVipSection: availableVipIds.length > 0,
    availableVipIds,
    totalRegistered: users.length,
    remainingFirstFiveSlots: Math.max(0, 5 - users.length),
  };
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function toSafeUser(u: StoredUser) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatarId: u.avatarId,
    customPhoto: u.customPhoto,
    emailVerified: u.emailVerified,
    registrationOrder: u.registrationOrder,
  };
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function getSessionToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE] || null;
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Max-Age=604800',
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function getBaseUrl(req: Request): string {
  const configured = process.env.APP_URL;
  if (configured && configured.startsWith('http') && !configured.includes('MY_APP_URL')) {
    return configured.replace(/\/$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || `localhost:${PORT}`;
  const cleanHost = host.replace(/[^a-zA-Z0-9.:-]/g, '');
  return `${proto === 'https' ? 'https' : 'http'}://${cleanHost}`;
}

function isOriginValid(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const expectedHost = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
    return originHost === expectedHost || req.headers['x-requested-with'] === 'XMLHttpRequest';
  } catch {
    return false;
  }
}

async function sendRealVerificationEmail(
  toEmail: string,
  userName: string,
  verifyUrl: string,
): Promise<{ sent: boolean; error?: string }> {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  if (!smtpUser || !smtpPass) {
    return { sent: false };
  }

  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const safeName = escapeHtml(userName);
  const safeUrl = escapeHtml(verifyUrl);

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #F2F1F2; padding: 32px 16px; color: #163E62;">
      <div style="max-width: 540px; margin: 0 auto; background: #FFFFFF; border: 1px solid #A5A2DA; border-radius: 16px; padding: 32px;">
        <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #416799; letter-spacing: 0.06em; text-transform: uppercase;">
          Psicología Social · Sección 41401 · UNELMLK
        </p>
        <h1 style="margin: 0 0 16px; font-size: 24px; color: #163E62;">
          La Tiama: sector I
        </h1>
        <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #334155;">
          Hola <strong>${safeName}</strong>,
        </p>
        <p style="margin: 0 0 22px; font-size: 15px; line-height: 1.6; color: #334155;">
          Tenemos el gusto de darte la bienvenida al portal comunitario de <strong>La Tiama: sector I</strong> («Somos seres sociales»). Para activar tu cuenta, presiona el botón de verificación:
        </p>
        <div style="margin: 26px 0; text-align: center;">
          <a href="${safeUrl}" style="display: inline-block; background-color: #163E62; color: #FFFFFF; text-decoration: none; font-weight: 700; font-size: 14px; padding: 14px 28px; border-radius: 10px;">
            Verificar tu cuenta
          </a>
        </div>
        <p style="margin: 0 0 8px; font-size: 12px; color: #416799;">
          Si el botón no funciona, copia y pega este enlace en tu navegador:
        </p>
        <p style="margin: 0; font-size: 12px; word-break: break-all; color: #72A7D6;">
          ${safeUrl}
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"La Tiama: sector I · UNELMLK" <${smtpUser}>`,
      to: toEmail,
      subject: 'Verifica tu cuenta · La Tiama: sector I (UNELMLK)',
      html,
    });
    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al enviar correo SMTP';
    return { sent: false, error: message };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  app.get('/favicon.ico', (_req, res) => {
    const iconPath = path.resolve(process.cwd(), 'public/assets/logo-psicologia-social.png');
    if (fs.existsSync(iconPath)) {
      res.sendFile(iconPath);
      return;
    }
    res.status(204).end();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    });
  });

  app.get('/api/avatars/availability', (req, res) => {
    const users = readUsers();
    const token = getSessionToken(req);
    const userId = token ? sessions.get(token) : undefined;
    res.json(getVipAvailability(users, userId));
  });

  app.get('/api/auth/me', (req, res) => {
    const users = readUsers();
    const token = getSessionToken(req);
    const userId = token ? sessions.get(token) : undefined;
    const found = userId ? users.find((u) => u.id === userId) : undefined;

    res.json({
      user: found ? toSafeUser(found) : null,
      vipAvailability: getVipAvailability(users, found?.id),
      smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    });
  });

  app.post('/api/auth/register', async (req, res) => {
    if (!isOriginValid(req)) {
      res.status(403).json({ error: 'Origen no permitido.' });
      return;
    }

    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 120) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rawRole = typeof body.role === 'string' ? body.role.trim().slice(0, 60) : '';
    const role = rawRole || 'Estudiante UNELMLK';
    let avatarId = typeof body.avatarId === 'string' ? body.avatarId.slice(0, 40) : 'std-01';
    const customPhoto =
      typeof body.customPhoto === 'string' && body.customPhoto.startsWith('data:image/')
        ? body.customPhoto.slice(0, 1_500_000)
        : undefined;

    if (!name || !email.includes('@') || password.length < 4 || !rawRole) {
      res.status(400).json({
        error: 'Completa nombre, participación, correo válido y una clave de al menos 4 caracteres.',
      });
      return;
    }

    const users = readUsers();
    const existing = users.find((u) => u.email === email);
    const availability = getVipAvailability(users, existing?.id);

    if (VIP_AVATAR_IDS.includes(avatarId) && !availability.availableVipIds.includes(avatarId)) {
      avatarId = 'std-01';
    }

    const verificationToken = crypto.randomBytes(24).toString('hex');

    let savedUser: StoredUser;
    if (existing) {
      existing.name = name;
      existing.passwordHash = hashPassword(password);
      existing.role = role;
      existing.avatarId = avatarId;
      existing.customPhoto = customPhoto;
      existing.emailVerified = false;
      existing.verificationToken = verificationToken;
      savedUser = existing;
    } else {
      savedUser = {
        id: `usr-${crypto.randomUUID()}`,
        name,
        email,
        passwordHash: hashPassword(password),
        role,
        avatarId,
        customPhoto,
        emailVerified: false,
        verificationToken,
        registrationOrder: users.length + 1,
        createdAt: new Date().toISOString(),
      };
      users.push(savedUser);
    }

    writeUsers(users);

    const sessionToken = crypto.randomBytes(32).toString('hex');
    sessions.set(sessionToken, savedUser.id);
    setSessionCookie(req, res, sessionToken);

    const verifyUrl = `${getBaseUrl(req)}/?verify_token=${encodeURIComponent(verificationToken)}`;
    const mailResult = await sendRealVerificationEmail(email, name, verifyUrl);

    res.json({
      ok: true,
      emailSent: mailResult.sent,
      smtpError: mailResult.error,
      verifyUrl: mailResult.sent ? undefined : verifyUrl,
      sessionToken,
      user: toSafeUser(savedUser),
      vipAvailability: getVipAvailability(users, savedUser.id),
    });
  });

  app.post('/api/auth/resend-verification', async (req, res) => {
    const token = getSessionToken(req);
    const userId = token ? sessions.get(token) : undefined;
    const users = readUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) {
      res.status(401).json({ error: 'Sesión no encontrada.' });
      return;
    }
    const newVerifyToken = crypto.randomBytes(24).toString('hex');
    user.verificationToken = newVerifyToken;
    writeUsers(users);

    const verifyUrl = `${getBaseUrl(req)}/?verify_token=${encodeURIComponent(newVerifyToken)}`;
    const mailResult = await sendRealVerificationEmail(user.email, user.name, verifyUrl);
    res.json({
      ok: true,
      emailSent: mailResult.sent,
      smtpError: mailResult.error,
      verifyUrl: mailResult.sent ? undefined : verifyUrl,
    });
  });

  app.post('/api/auth/verify', (req, res) => {
    const verifyToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    if (!verifyToken) {
      res.status(400).json({ error: 'Token de verificación inválido.' });
      return;
    }

    const users = readUsers();
    const user = users.find((u) => u.verificationToken === verifyToken);
    if (!user) {
      res.status(404).json({ error: 'El enlace de verificación expiró o no es válido.' });
      return;
    }

    user.emailVerified = true;
    user.verificationToken = undefined;
    writeUsers(users);

    const sessionToken = crypto.randomBytes(32).toString('hex');
    sessions.set(sessionToken, user.id);
    setSessionCookie(req, res, sessionToken);

    res.json({
      ok: true,
      sessionToken,
      user: toSafeUser(user),
      vipAvailability: getVipAvailability(users, user.id),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    if (!isOriginValid(req)) {
      res.status(403).json({ error: 'Origen no permitido.' });
      return;
    }
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const users = readUsers();
    const user = users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Correo o clave incorrectos.' });
      return;
    }

    const sessionToken = crypto.randomBytes(32).toString('hex');
    sessions.set(sessionToken, user.id);
    setSessionCookie(req, res, sessionToken);

    res.json({
      ok: true,
      sessionToken,
      user: toSafeUser(user),
      vipAvailability: getVipAvailability(users, user.id),
    });
  });

  app.post('/api/auth/profile-photo', (req, res) => {
    if (!isOriginValid(req)) {
      res.status(403).json({ error: 'Origen no permitido.' });
      return;
    }
    const token = getSessionToken(req);
    const userId = token ? sessions.get(token) : undefined;
    if (!userId) {
      res.status(401).json({ error: 'Debes iniciar sesión.' });
      return;
    }
    const users = readUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado.' });
      return;
    }

    let avatarId = typeof req.body?.avatarId === 'string' ? req.body.avatarId.slice(0, 40) : user.avatarId;
    const availability = getVipAvailability(users, user.id);
    if (
      VIP_AVATAR_IDS.includes(avatarId) &&
      avatarId !== user.avatarId &&
      !availability.availableVipIds.includes(avatarId)
    ) {
      avatarId = user.avatarId;
    }

    const customPhoto =
      typeof req.body?.customPhoto === 'string' && req.body.customPhoto.startsWith('data:image/')
        ? req.body.customPhoto.slice(0, 1_500_000)
        : undefined;

    user.avatarId = avatarId;
    user.customPhoto = customPhoto;
    writeUsers(users);

    res.json({
      ok: true,
      user: toSafeUser(user),
      vipAvailability: getVipAvailability(users, user.id),
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = getSessionToken(req);
    if (token) sessions.delete(token);
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
