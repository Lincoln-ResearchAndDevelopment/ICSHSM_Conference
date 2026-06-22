import bcrypt from 'bcryptjs';
import * as jose from 'jose';

// Fetch the secret key and encode it for jose
const JWT_SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || '82ceaf00c47f99f96f3ab90eb7f8425d88ac5afb40dcfe04ab2e05395beda5b015fa0c0cc2d907d13c0dbe0e252145d7853b1fd40b07f5bae61fe6e3861006d0'
);

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: { userId: string; email: string; role: string }): Promise<string> {
  return new jose.SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET_KEY);
}

export async function verifySessionToken(token: string): Promise<{ userId: string; email: string; role: string } | null> {
  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET_KEY, {
      algorithms: ['HS256'],
    });
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as string,
    };
  } catch (error) {
    return null;
  }
}
