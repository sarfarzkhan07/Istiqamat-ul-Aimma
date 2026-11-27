import { useAuthStore } from '../stores/useAuthStore';

export const DEFAULT_AUTH_REQUIRED_MESSAGE = 'Please login to use this feature';

/**
 * Centralized guard utility for all database-driven and protected interactions.
 * If user is authenticated, executes the given action.
 * If user is NOT authenticated:
 * - Does NOT mutate state or DB
 * - Shows toast notification: "Please login to use this feature"
 * - Triggers login flow (opens AuthModal in login mode)
 *
 * @param action Optional callback to execute if authenticated
 * @param message Custom notification message (defaults to "Please login to use this feature")
 * @returns boolean indicating whether the user was authenticated and the action ran
 */
export function requireAuth(
  action?: () => void,
  message: string = DEFAULT_AUTH_REQUIRED_MESSAGE
): boolean {
  const { isAuthenticated, user, openLoginModal, showAuthToast } = useAuthStore.getState();

  if (!isAuthenticated || !user) {
    if (showAuthToast) {
      showAuthToast(message);
    }
    if (openLoginModal) {
      openLoginModal(message);
    }
    return false;
  }

  if (action) {
    action();
  }
  return true;
}

/**
 * Asynchronous version of requireAuth for async handlers.
 */
export async function requireAuthAsync<T>(
  action: () => Promise<T>,
  message: string = DEFAULT_AUTH_REQUIRED_MESSAGE
): Promise<T | undefined> {
  const { isAuthenticated, user, openLoginModal, showAuthToast } = useAuthStore.getState();

  if (!isAuthenticated || !user) {
    if (showAuthToast) {
      showAuthToast(message);
    }
    if (openLoginModal) {
      openLoginModal(message);
    }
    return undefined;
  }

  return await action();
}
