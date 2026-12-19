import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import {
  buildEmailVerificationUrl,
  isDisposableEmail,
  isValidEmailFormat,
  normalizeEmail,
} from '../lib/authVerification';
import { sanitizeAuthErrorMessage } from '../lib/authError';
import { useAuthStore } from '../stores/useAuthStore';

const mockAdminAccount = {
  create: vi.fn(),
  createEmailPasswordSession: vi.fn(),
  updateEmailVerification: vi.fn(),
};
const mockAdminUsers = {
  delete: vi.fn(),
  deleteSession: vi.fn(),
};
const mockDatabases = {
  updateDocument: vi.fn(),
  createDocument: vi.fn(),
};
const mockSessionAccount = {
  get: vi.fn(),
  createEmailVerification: vi.fn(),
  deleteSession: vi.fn(),
  updatePrefs: vi.fn(),
};

vi.mock('@/lib/appwrite-server', () => ({
  SESSION_COOKIE_NAME: 'a_session_test',
  createAdminClient: () => ({
    account: mockAdminAccount,
    users: mockAdminUsers,
    databases: mockDatabases,
  }),
  createSessionClient: () => ({
    account: mockSessionAccount,
    databases: mockDatabases,
  }),
  upsertServerUserDocument: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/lib/recordCrypto', () => ({
  buildEncryptedStorageDocument: (_col: string, _uid: string, payload: Record<string, any>) => ({
    ...payload,
  }),
}));

import { POST as registerPost } from '../app/api/auth/register/route';
import { POST as loginPost } from '../app/api/auth/login/route';
import { GET as meGet } from '../app/api/auth/me/route';
import { POST as verifyEmailPost } from '../app/api/auth/verify-email/route';
import { POST as resendVerificationPost } from '../app/api/auth/resend-verification/route';

function makeJsonReq(url: string, body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

describe('Email Verification Auth Enforcement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSessionAccount.deleteSession.mockResolvedValue({});
    mockAdminUsers.delete.mockResolvedValue({});
    mockAdminUsers.deleteSession.mockResolvedValue({});
    mockSessionAccount.updatePrefs.mockResolvedValue({});
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      authModalOpen: false,
      authModalMode: 'register',
      pendingVerificationEmail: null,
      error: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates email format, normalizes casing, blocks disposable domains, and resists host spoofing', () => {
    expect(normalizeEmail('  User@Gmail.COM ')).toBe('user@gmail.com');
    expect(isValidEmailFormat('user@gmail.com')).toBe(true);
    expect(isValidEmailFormat('not-an-email')).toBe(false);
    expect(isDisposableEmail('temp@mailinator.com')).toBe(true);
    expect(isDisposableEmail('real@gmail.com')).toBe(false);

    const spoofedReq = makeJsonReq(
      'https://istiqamat-ul-aimma.vercel.app/api/auth/register',
      {},
      { 'x-forwarded-host': 'evil.example.com', 'x-forwarded-proto': 'https' }
    );
    expect(buildEmailVerificationUrl(spoofedReq)).toBe(
      'https://istiqamat-ul-aimma.vercel.app/verify-email'
    );

    const localReq = makeJsonReq('http://localhost:3000/api/auth/register', {}, { host: 'localhost:3000' });
    expect(buildEmailVerificationUrl(localReq)).toBe('http://localhost:3000/verify-email');
  });

  it('sanitizes verification-related error types cleanly', () => {
    expect(sanitizeAuthErrorMessage({ type: 'email_not_verified' }, 'fallback')).toContain(
      'verify your email'
    );
    expect(sanitizeAuthErrorMessage({ type: 'user_invalid_token' }, 'fallback')).toContain(
      'invalid or has expired'
    );
  });

  it('register rejects disposable emails and invalid passwords before calling Appwrite', async () => {
    const resDisposable = await registerPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/register', {
        email: 'fake@yopmail.com',
        password: 'StrongPassword123',
      })
    );
    expect(resDisposable.status).toBe(400);
    expect(mockAdminAccount.create).not.toHaveBeenCalled();

    const resShort = await registerPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/register', {
        email: 'user@gmail.com',
        password: '123',
      })
    );
    expect(resShort.status).toBe(400);
    expect(mockAdminAccount.create).not.toHaveBeenCalled();
  });

  it('register sends verification email, deletes temp session, and sets NO auth session cookie', async () => {
    mockAdminAccount.create.mockResolvedValue({ $id: 'u_new_1' });
    mockAdminAccount.createEmailPasswordSession.mockResolvedValue({
      $id: 'sess_tmp_1',
      userId: 'u_new_1',
      secret: 'secret_tmp_1',
    });
    mockSessionAccount.createEmailVerification.mockResolvedValue({ $id: 'tok_1' });

    const res = await registerPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/register', {
        email: '  NewUser@Gmail.com ',
        password: 'StrongPassword123',
        name: 'New User',
        birthdate: '2000-01-01',
        gender: 'male',
      })
    );

    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.requiresVerification).toBe(true);
    expect(body.email).toBe('newuser@gmail.com');
    expect(mockSessionAccount.createEmailVerification).toHaveBeenCalledWith({
      url: 'https://istiqamat-ul-aimma.vercel.app/verify-email',
    });
    expect(mockSessionAccount.deleteSession).toHaveBeenCalledWith({ sessionId: 'current' });
    expect(res.cookies.get('a_session_test')?.value || '').toBe('');
  });

  it('register rolls back created user if sending verification email fails', async () => {
    mockAdminAccount.create.mockResolvedValue({ $id: 'u_fail_1' });
    mockAdminAccount.createEmailPasswordSession.mockResolvedValue({
      $id: 'sess_tmp_2',
      userId: 'u_fail_1',
      secret: 'secret_tmp_2',
    });
    mockSessionAccount.createEmailVerification.mockRejectedValue({
      code: 503,
      type: 'general_smtp_disabled',
      message: 'SMTP is disabled',
    });

    const res = await registerPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/register', {
        email: 'fakeuser@gmail.com',
        password: 'StrongPassword123',
      })
    );

    expect(res.status).toBe(503);
    expect(mockAdminUsers.delete).toHaveBeenCalledWith({ userId: 'u_fail_1' });
  });

  it('login blocks unverified accounts with 403 and allows verified accounts', async () => {
    mockAdminAccount.createEmailPasswordSession.mockResolvedValue({
      $id: 'sess_login_1',
      userId: 'u_1',
      secret: 'secret_1',
    });
    mockSessionAccount.get.mockResolvedValue({ $id: 'u_1', emailVerification: false });

    const resBlocked = await loginPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/login', {
        email: 'unverified@gmail.com',
        password: 'StrongPassword123',
      })
    );
    const blockedBody = await resBlocked.json();
    expect(resBlocked.status).toBe(403);
    expect(blockedBody.type).toBe('email_not_verified');
    expect(blockedBody.requiresVerification).toBe(true);
    expect(mockSessionAccount.deleteSession).toHaveBeenCalledWith({ sessionId: 'current' });
    expect(resBlocked.cookies.get('a_session_test')?.value || '').toBe('');

    mockSessionAccount.get.mockResolvedValue({ $id: 'u_1', emailVerification: true });
    const resAllowed = await loginPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/login', {
        email: 'verified@gmail.com',
        password: 'StrongPassword123',
      })
    );
    expect(resAllowed.status).toBe(200);
    expect(resAllowed.cookies.get('a_session_test')?.value).toBe('secret_1');
  });

  it('me rejects stale unverified sessions and clears cookie', async () => {
    mockSessionAccount.get.mockResolvedValue({ $id: 'u_unv', emailVerification: false });
    const req = new NextRequest('https://istiqamat-ul-aimma.vercel.app/api/auth/me', {
      headers: { cookie: 'a_session_test=stale_secret' },
    });
    const res = await meGet(req);
    expect(res.status).toBe(401);
    expect(mockSessionAccount.deleteSession).toHaveBeenCalledWith({ sessionId: 'current' });
    expect(res.cookies.get('a_session_test')?.value || '').toBe('');
  });

  it('verify-email confirms token and rejects missing params', async () => {
    const resBad = await verifyEmailPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/verify-email', {
        userId: 'u_1',
      })
    );
    expect(resBad.status).toBe(400);

    mockAdminAccount.updateEmailVerification.mockResolvedValue({});
    const resOk = await verifyEmailPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/verify-email', {
        userId: 'u_1',
        secret: 'sec_123',
      })
    );
    expect(resOk.status).toBe(200);
    expect(mockAdminAccount.updateEmailVerification).toHaveBeenCalledWith({
      userId: 'u_1',
      secret: 'sec_123',
    });
  });

  it('resend-verification sends new link for unverified user and cleans up temp session', async () => {
    mockAdminAccount.createEmailPasswordSession.mockResolvedValue({
      $id: 'sess_res_1',
      userId: 'u_2',
      secret: 'secret_res_1',
    });
    mockSessionAccount.get.mockResolvedValue({ $id: 'u_2', emailVerification: false });
    mockSessionAccount.createEmailVerification.mockResolvedValue({});

    const res = await resendVerificationPost(
      makeJsonReq('https://istiqamat-ul-aimma.vercel.app/api/auth/resend-verification', {
        email: 'user@gmail.com',
        password: 'StrongPassword123',
      })
    );
    expect(res.status).toBe(200);
    expect(mockSessionAccount.createEmailVerification).toHaveBeenCalled();
    expect(mockSessionAccount.deleteSession).toHaveBeenCalledWith({ sessionId: 'current' });
  });

  it('useAuthStore.register stays logged out and switches to login when requiresVerification is true', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            success: true,
            requiresVerification: true,
            email: 'verifyme@gmail.com',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
    );

    const ok = await useAuthStore
      .getState()
      .register('verifyme@gmail.com', 'StrongPassword123', 'Tester');
    expect(ok).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().pendingVerificationEmail).toBe('verifyme@gmail.com');
    expect(useAuthStore.getState().authModalMode).toBe('login');
  });
});
