import { randomUUID } from 'node:crypto';
import { generatePassword, hashPassword, verifyPassword } from '../lib/passwords.js';
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, createToken, sessionCookie, verifyToken } from '../lib/session.js';
import {
  ValidationError, parseInvitationInput, publicView, slugify, summarize, toCsv,
} from '../lib/invitations.js';

const FAILED_LOGIN_DELAY_MS = 800;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const UNAUTHORIZED = { status: 401, jsonBody: { error: 'Bitte als Admin anmelden.' } };
const NOT_FOUND = { status: 404, jsonBody: { error: 'Einladung nicht gefunden.' } };
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 100;

function parsePassword(value) {
  const password = String(value ?? '');
  if (!password) return null;
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw new ValidationError(`Das Passwort muss ${MIN_PASSWORD_LENGTH} bis ${MAX_PASSWORD_LENGTH} Zeichen lang sein.`);
  }
  return password;
}

export function createAdminHandlers({ store, config, now = () => new Date(), failedLoginDelayMs = FAILED_LOGIN_DELAY_MS }) {
  const isAdmin = (cookies) =>
    verifyToken(cookies[ADMIN_COOKIE], config.sessionSecret, now().getTime())?.role === 'admin';

  // Wraps a handler with the admin check and maps validation errors to 400.
  const adminOnly = (handler) => async (request) => {
    if (!isAdmin(request.cookies)) return UNAUTHORIZED;
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof ValidationError) return { status: 400, jsonBody: { error: error.message } };
      throw error;
    }
  };

  async function generatedUsername(displayName) {
    const base = slugify(displayName) || 'einladung';
    let username = base;
    for (let suffix = 2; await store.getByUsername(username); suffix++) username = `${base}-${suffix}`;
    return username;
  }

  // Usernames are slugified so guests can type them case-insensitively.
  async function chosenUsername(requested, ownId = null) {
    const username = slugify(requested);
    if (!username) throw new ValidationError('Der Benutzername darf nur Buchstaben, Zahlen und Bindestriche enthalten.');
    const existing = await store.getByUsername(username);
    if (existing && existing.id !== ownId) throw new ValidationError(`Der Benutzername „${username}“ ist schon vergeben.`);
    return username;
  }

  return {
    async login({ body }) {
      const password = String(body?.password ?? '');
      if (!password || !(await verifyPassword(password, config.adminPasswordHash))) {
        await sleep(failedLoginDelayMs);
        return { status: 401, jsonBody: { error: 'Passwort ist falsch.' } };
      }
      const token = createToken({ role: 'admin' }, config.sessionSecret, ADMIN_SESSION_SECONDS, now().getTime());
      return { status: 200, jsonBody: { ok: true }, cookies: [sessionCookie(ADMIN_COOKIE, token, ADMIN_SESSION_SECONDS)] };
    },

    list: adminOnly(async () => {
      const invitations = (await store.list()).map(publicView);
      return { status: 200, jsonBody: { invitations, summary: summarize(invitations) } };
    }),

    create: adminOnly(async ({ body }) => {
      const { displayName } = parseInvitationInput(body);
      const requestedUsername = String(body.username ?? '').trim();
      const username = requestedUsername ? await chosenUsername(requestedUsername) : await generatedUsername(displayName);
      const password = parsePassword(body.password) ?? generatePassword();
      const createdAt = now().toISOString();
      const invitation = await store.create({
        id: randomUUID(),
        username,
        passwordHash: await hashPassword(password),
        displayName,
        guests: [],
        respondedAt: null,
        createdAt,
        updatedAt: createdAt,
      });
      return { status: 201, jsonBody: { invitation: publicView(invitation), password } };
    }),

    update: adminOnly(async ({ params, body }) => {
      const invitation = await store.getById(params.id);
      if (!invitation) return NOT_FOUND;
      const { displayName } = parseInvitationInput(body);
      const requestedUsername = String(body.username ?? '').trim();
      const username = requestedUsername ? await chosenUsername(requestedUsername, invitation.id) : invitation.username;
      const password = parsePassword(body.password);
      const passwordHash = password ? await hashPassword(password) : invitation.passwordHash;
      const updated = await store.replace({ ...invitation, displayName, username, passwordHash, updatedAt: now().toISOString() });
      return { status: 200, jsonBody: { invitation: publicView(updated), ...(password && { password }) } };
    }),

    remove: adminOnly(async ({ params }) => {
      if (!(await store.getById(params.id))) return NOT_FOUND;
      await store.remove(params.id);
      return { status: 204 };
    }),

    resetPassword: adminOnly(async ({ params }) => {
      const invitation = await store.getById(params.id);
      if (!invitation) return NOT_FOUND;
      const password = generatePassword();
      await store.replace({ ...invitation, passwordHash: await hashPassword(password), updatedAt: now().toISOString() });
      return { status: 200, jsonBody: { username: invitation.username, password } };
    }),

    exportCsv: adminOnly(async () => ({
      status: 200,
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="antworten.csv"' },
      body: toCsv(await store.list()),
    })),
  };
}
