import { useAuthStore } from '../stores/useAuthStore.js';

export const DEFAULT_AUTH_REQUIRED_MESSAGE = 'Please login to use this feature';

/**
 * Centralized guard utility for all database-driven and protected interactions.
 *
 * Synchronous by design: reads a fresh snapshot via getState() and invokes the
 * action immediately, so callers can use it inline in event handlers without
 * awaiting. If the user is not authenticated the action is NOT run, no state is
 * mutated, a toast is shown, and the login modal opens.
 *
 * @param action Optional callback executed only when authenticated
 * @param message Custom notification message
 * @returns true when the user was authenticated and the action ran
 */
export function requireAuth(
  action?: () => void,
  message: string = DEFAULT_AUTH_REQUIRED_MESSAGE
): boolean {
  const { isAuthenticated, user, openLoginModal, showAuthToast } =
    useAuthStore.getState();

  if (!isAuthenticated || !user) {
    showAuthToast?.(message);
    openLoginModal?.(message);
    return false;
  }

  action?.();
  return true;
}

/**
 * Asynchronous counterpart, for handlers that must await before acting.
 * Resolves to undefined when the user is not authenticated.
 */
export async function requireAuthAsync<T>(
  action: () => Promise<T>,
  message: string = DEFAULT_AUTH_REQUIRED_MESSAGE
): Promise<T | undefined> {
  const { isAuthenticated, user, openLoginModal, showAuthToast } =
    useAuthStore.getState();

  if (!isAuthenticated || !user) {
    showAuthToast?.(message);
    openLoginModal?.(message);
    return undefined;
  }

  return action();
}