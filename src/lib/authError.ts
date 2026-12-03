/**
 * Maps internal authentication/backend exceptions to safe, user-facing messages
 * without exposing API keys, provider names, or internal configuration details.
 */
export function sanitizeAuthErrorMessage(err: any, fallback: string): string {
  const type = String(err?.type || '');
  const raw = String(err?.message || '').trim();
  const lower = raw.toLowerCase();

  if (type === 'user_invalid_credentials') {
    return 'Invalid email or password.';
  }
  if (type === 'user_already_exists') {
    return 'An account with this email already exists.';
  }
  if (type === 'user_password_pwned') {
    return 'This password has appeared in a data breach. Please choose a different one.';
  }

  const containsInternalDetails =
    !raw ||
    lower.includes('appwrite') ||
    lower.includes('api_key') ||
    lower.includes('api key') ||
    lower.includes('sessions.write') ||
    lower.includes('scope') ||
    lower.includes('project with the requested') ||
    lower.includes('missing required parameter') ||
    lower.includes('unauthorized');

  return containsInternalDetails ? fallback : raw;
}
