import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization token' });
  }

  const token = authHeader.split('Bearer ')[1];

  // Support Instant Demo Authentication Tokens
  if (token.startsWith('demo-token-')) {
    const isDemoAdmin = token.includes('-admin');
    req.user = {
      uid: isDemoAdmin ? 'demo-admin-uid' : 'demo-candidate-uid',
      email: isDemoAdmin ? 'admin@resumecraft.ai' : 'candidate@resumecraft.ai',
      name: isDemoAdmin ? 'Administrator (Demo)' : 'Candidate (Alex Vance)',
      auth_time: Math.floor(Date.now() / 1000),
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400 * 30,
      firebase: { identities: {}, sign_in_provider: 'demo' },
      aud: 'resumecraft',
      iss: 'resumecraft',
      sub: isDemoAdmin ? 'demo-admin-uid' : 'demo-candidate-uid',
    } as DecodedIdToken;
    return next();
  }

  // Support App Account Tokens (Email & Password registered accounts)
  if (token.startsWith('app-token-')) {
    try {
      const base64Data = token.substring('app-token-'.length);
      const parsed = JSON.parse(Buffer.from(base64Data, 'base64url').toString('utf8'));
      if (parsed && parsed.uid && parsed.email) {
        req.user = {
          uid: parsed.uid,
          email: parsed.email,
          name: parsed.displayName || parsed.name || parsed.username || parsed.email,
          auth_time: Math.floor(Date.now() / 1000),
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 86400 * 30,
          firebase: { identities: {}, sign_in_provider: 'password' },
          aud: 'resumecraft',
          iss: 'resumecraft',
          sub: parsed.uid,
        } as DecodedIdToken;
        return next();
      }
    } catch (parseErr) {
      console.error('Failed to parse app token:', parseErr);
    }
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};
