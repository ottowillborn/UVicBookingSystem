// obtained with prompt 6.1
// DecodeClaims + types

export type Role = 'staff' | 'registrar' | 'admin';
export type Claims = { sub: string; email?: string; permission?: Role };

// Function to decode access token to get user and permissions
export function decodeClaims(token: string | null): Claims | null {
  if (!token) return null;
  try {
    const [, payload] = token.split('.');
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// export default decodeClaims;