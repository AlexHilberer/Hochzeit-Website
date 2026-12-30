import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAdminHandlers } from '../src/handlers/admin.js';
import { createGuestHandlers } from '../src/handlers/guest.js';
import { ADMIN_PASSWORD, createConfig, createFakeStore, cookiesFrom, sampleInvitation } from './helpers.js';

async function setup() {
  const store = createFakeStore([await sampleInvitation()]);
  const config = await createConfig();
  const admin = createAdminHandlers({ store, config, failedLoginDelayMs: 0 });
  const guest = createGuestHandlers({ store, config, failedLoginDelayMs: 0 });
  const cookies = cookiesFrom(await admin.login({ body: { password: ADMIN_PASSWORD } }));
  return { store, admin, guest, cookies };
}

test('admin login rejects a wrong password', async () => {
  const { admin } = await setup();
  assert.equal((await admin.login({ body: { password: 'wrong' } })).status, 401);
});

test('admin routes reject missing and guest sessions', async () => {
  const { admin, guest } = await setup();
  const guestCookies = cookiesFrom(await guest.login({ body: { username: 'familie-mueller', password: 'guest-pass' } }));
  assert.equal((await admin.list({ cookies: {} })).status, 401);
  assert.equal((await admin.list({ cookies: guestCookies })).status, 401);
  assert.equal((await admin.exportCsv({ cookies: guestCookies })).status, 401);
});

test('list returns invitations without hashes plus a summary', async () => {
  const { admin, cookies } = await setup();
  const response = await admin.list({ cookies });
  assert.equal(response.status, 200);
  assert.equal(response.jsonBody.invitations[0].passwordHash, undefined);
  assert.equal(response.jsonBody.summary.open, 1);
});

test('create generates unique usernames and a working password', async () => {
  const { admin, guest, cookies } = await setup();
  const response = await admin.create({ cookies, body: { displayName: 'Familie Müller' } });
  assert.equal(response.status, 201);
  assert.equal(response.jsonBody.invitation.username, 'familie-mueller-2');
  assert.deepEqual(response.jsonBody.invitation.guests, []);
  assert.ok(response.jsonBody.invitation.createdAt);
  assert.equal(response.jsonBody.invitation.updatedAt, response.jsonBody.invitation.createdAt);
  const login = await guest.login({ body: { username: 'familie-mueller-2', password: response.jsonBody.password } });
  assert.equal(login.status, 200);
});

test('create validates input', async () => {
  const { admin, cookies } = await setup();
  assert.equal((await admin.create({ cookies, body: { displayName: '' } })).status, 400);
  assert.equal((await admin.create({ cookies, body: { displayName: 'X'.repeat(101) } })).status, 400);
  assert.equal((await admin.create({ cookies, body: { displayName: 'X', username: '!!!' } })).status, 400);
});

test('create accepts a chosen username and password', async () => {
  const { admin, guest, cookies } = await setup();
  const response = await admin.create({ cookies, body: { displayName: 'Oma', username: 'Oma Erna', password: 'kuchen123' } });
  assert.equal(response.status, 201);
  assert.equal(response.jsonBody.invitation.username, 'oma-erna');
  assert.equal(response.jsonBody.password, 'kuchen123');
  assert.equal((await guest.login({ body: { username: 'oma-erna', password: 'kuchen123' } })).status, 200);
});

test('create rejects a taken username and a short password', async () => {
  const { admin, cookies } = await setup();
  assert.equal((await admin.create({ cookies, body: { displayName: 'X', username: 'familie-mueller' } })).status, 400);
  assert.equal((await admin.create({ cookies, body: { displayName: 'X', password: '12345' } })).status, 400);
});

test('update changes username and password', async () => {
  const { admin, guest, cookies } = await setup();
  const response = await admin.update({
    cookies, params: { id: 'inv-1' }, body: { displayName: 'Familie Müller', username: 'muellers', password: 'neues-pw' },
  });
  assert.equal(response.status, 200);
  assert.equal(response.jsonBody.invitation.username, 'muellers');
  assert.equal(response.jsonBody.password, 'neues-pw');
  assert.equal((await guest.login({ body: { username: 'familie-mueller', password: 'guest-pass' } })).status, 401);
  assert.equal((await guest.login({ body: { username: 'muellers', password: 'neues-pw' } })).status, 200);
});

test('update without password keeps the old one and allows the own username', async () => {
  const { admin, guest, store, cookies } = await setup();
  await store.create({ ...(await sampleInvitation()), id: 'inv-2', username: 'andere' });
  const body = { displayName: 'Familie Müller', username: 'familie-mueller', password: '' };
  const response = await admin.update({ cookies, params: { id: 'inv-1' }, body });
  assert.equal(response.status, 200);
  assert.equal(response.jsonBody.password, undefined);
  assert.equal((await guest.login({ body: { username: 'familie-mueller', password: 'guest-pass' } })).status, 200);
  const taken = await admin.update({ cookies, params: { id: 'inv-1' }, body: { ...body, username: 'andere' } });
  assert.equal(taken.status, 400);
});

test('update renames and keeps the answers', async () => {
  const { admin, store, cookies } = await setup();
  store.items.get('inv-1').guests = [{ firstName: 'Anna', lastName: 'M', diet: 'alles', allergies: '' }];
  const response = await admin.update({ cookies, params: { id: 'inv-1' }, body: { displayName: 'Müllers' } });
  assert.equal(response.status, 200);
  assert.equal(store.items.get('inv-1').displayName, 'Müllers');
  assert.ok(store.items.get('inv-1').updatedAt);
  assert.equal(store.items.get('inv-1').guests.length, 1);
  assert.equal((await admin.update({ cookies, params: { id: 'missing' }, body: { displayName: 'X' } })).status, 404);
});

test('resetPassword replaces the old password', async () => {
  const { admin, guest, cookies } = await setup();
  const { jsonBody } = await admin.resetPassword({ cookies, params: { id: 'inv-1' } });
  assert.equal((await guest.login({ body: { username: 'familie-mueller', password: 'guest-pass' } })).status, 401);
  assert.equal((await guest.login({ body: { username: 'familie-mueller', password: jsonBody.password } })).status, 200);
});

test('remove deletes the invitation', async () => {
  const { admin, store, cookies } = await setup();
  assert.equal((await admin.remove({ cookies, params: { id: 'inv-1' } })).status, 204);
  assert.equal(store.items.size, 0);
  assert.equal((await admin.remove({ cookies, params: { id: 'inv-1' } })).status, 404);
});

test('exportCsv returns one row per guest', async () => {
  const { admin, cookies } = await setup();
  const response = await admin.exportCsv({ cookies });
  assert.equal(response.status, 200);
  assert.match(response.headers['Content-Type'], /text\/csv/);
  assert.equal(response.body.trim().split('\r\n').length, 2);
});
