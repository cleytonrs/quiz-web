/** Claims of the quiz-api JWT that the UI relies on. */
export interface JwtPayload {
  sub?: string;
  email?: string;
  exp?: number;
  role?: string | string[];
}

/**
 * Decodes the payload of a JWT without validating the signature.
 * The UI only uses it to hide expired sessions and admin-only links: every request
 * is still authorized by the API.
 */
export function decodeJwtPayload(token: string | null): JwtPayload | null {
  if (!token) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    );
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

/** True when the token has no expiry claim or the expiry is in the past. */
export function isTokenExpired(payload: JwtPayload | null, nowMs: number = Date.now()): boolean {
  if (!payload?.exp) {
    return true;
  }
  return payload.exp * 1000 <= nowMs;
}

export function hasRole(payload: JwtPayload | null, role: string): boolean {
  const roles = payload?.role;
  if (!roles) {
    return false;
  }
  return Array.isArray(roles) ? roles.includes(role) : roles === role;
}
