import { decodeJwtPayload, hasRole, isTokenExpired } from './jwt';

function makeToken(payload: object): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

describe('jwt utils', () => {
  it('should decode the payload of a token', () => {
    const payload = decodeJwtPayload(makeToken({ sub: 'user-1', email: 'a@b.com', exp: 2000000000 }));

    expect(payload?.sub).toBe('user-1');
    expect(payload?.email).toBe('a@b.com');
  });

  it('should return null for missing or malformed tokens', () => {
    expect(decodeJwtPayload(null)).toBeNull();
    expect(decodeJwtPayload('not-a-jwt')).toBeNull();
    expect(decodeJwtPayload('a.%%%.c')).toBeNull();
  });

  it('should detect expired tokens', () => {
    const now = Date.UTC(2026, 0, 1);
    const nowSeconds = now / 1000;

    expect(isTokenExpired({ exp: nowSeconds - 1 }, now)).toBe(true);
    expect(isTokenExpired({ exp: nowSeconds + 60 }, now)).toBe(false);
    expect(isTokenExpired({}, now)).toBe(true);
    expect(isTokenExpired(null, now)).toBe(true);
  });

  it('should read single and multiple role claims', () => {
    expect(hasRole({ role: 'Admin' }, 'Admin')).toBe(true);
    expect(hasRole({ role: ['User', 'Admin'] }, 'Admin')).toBe(true);
    expect(hasRole({ role: 'User' }, 'Admin')).toBe(false);
    expect(hasRole({}, 'Admin')).toBe(false);
  });
});
