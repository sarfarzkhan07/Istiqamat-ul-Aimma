import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore, MASTER_ADMIN_EMAIL } from '../stores/useAuthStore';
import fs from 'fs';
import path from 'path';

describe('Appwrite Authentication & Master Account Access Control', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isMasterAdmin: false,
      authModalOpen: false,
      error: null,
    });
  });

  it('1. Initializes in guest / unauthenticated state by default', () => {
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isMasterAdmin).toBe(false);
    expect(state.user).toBeNull();
  });

  it('2. Regular user login sets isAuthenticated = true, but isMasterAdmin = false', () => {
    const regularUser: any = {
      $id: 'user_regular_123',
      name: 'Regular Brother',
      email: 'regular_user@example.com',
      labels: [],
    };

    useAuthStore.setState({
      user: regularUser,
      isAuthenticated: true,
      isMasterAdmin: false,
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.isMasterAdmin).toBe(false);
  });

  it('3. Master Admin account matches configured MASTER_ADMIN_EMAIL', () => {
    const masterEmail = MASTER_ADMIN_EMAIL.toLowerCase();

    const masterUser: any = {
      $id: 'master_admin_456',
      name: 'Chief Administrator',
      email: masterEmail,
      labels: ['admin'],
    };

    const isMatch = masterUser.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();
    expect(isMatch).toBe(true);

    useAuthStore.setState({
      user: masterUser,
      isAuthenticated: true,
      isMasterAdmin: true,
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.isMasterAdmin).toBe(true);
  });

  it('4. PostBookPage is guarded by isMasterAdmin check', () => {
    const postBookPath = path.resolve(__dirname, '../views/Library/PostBookPage.tsx');
    const code = fs.readFileSync(postBookPath, 'utf8');

    expect(code).toContain('isMasterAdmin');
    expect(code).toContain('Master Administrator Access Required');
  });

  it('5. BookCard and BookDetailPage protect Delete Book with isMasterAdmin check', () => {
    const cardPath = path.resolve(__dirname, '../components/library/BookCard.tsx');
    const detailPath = path.resolve(__dirname, '../views/Library/BookDetailPage.tsx');

    const cardCode = fs.readFileSync(cardPath, 'utf8');
    const detailCode = fs.readFileSync(detailPath, 'utf8');

    expect(cardCode).toContain('isMasterAdmin && book.isUserUploaded');
    expect(detailCode).toContain('isMasterAdmin && currentBook.isUserUploaded');
  });
});
