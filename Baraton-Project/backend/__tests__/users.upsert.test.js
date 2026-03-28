const usersController = require('../src/controllers/users.controller');

// Mock firebaseAdmin admin.firestore.FieldValue.serverTimestamp
jest.mock('../src/config/firebaseAdmin', () => ({
  admin: { firestore: { FieldValue: { serverTimestamp: () => ({ _mockTs: true }) } } }
}));

const mockSet = jest.fn(() => Promise.resolve());
const mockGet = jest.fn(() => Promise.resolve({ exists: true, data: () => ({ name: 'Existing' }) }));
const mockDoc = jest.fn(() => ({ set: mockSet, get: mockGet }));

jest.mock('../src/config/firestore', () => ({
  getFirestore: () => ({ doc: mockDoc })
}));

function mockRes() {
  let statusCode = 200;
  const obj = { _status: null, _body: null };
  return {
    status(code) { statusCode = code; return this; },
    json(body) { obj._status = statusCode; obj._body = body; this._body = body; return body; },
  };
}

test('upsert writes valid profile', async () => {
  const req = { user: { uid: 'u1', email: 'user@example.com' }, body: { name: 'New Name', email: 'user@example.com', role: 'member' } };
  const res = mockRes();
  await usersController.upsert(req, res);
  expect(mockSet).toHaveBeenCalled();
  const callArg = mockSet.mock.calls[0][0];
  expect(callArg).toMatchObject({ name: 'New Name', email: 'user@example.com', role: 'member' });
});

test('upsert rejects invalid role', async () => {
  const req = { user: { uid: 'u1', email: 'user@example.com' }, body: { role: 'badrole' } };
  const res = mockRes();
  await usersController.upsert(req, res);
  expect(res._body.status).toBe('error');
  expect(res._body.message).toMatch(/Invalid role/);
});
