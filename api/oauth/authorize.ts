import { OAuth2Client } from 'google-auth-library';
import crypto from 'crypto';

// Fail closed: no hardcoded fallback secret. If OAUTH_SESSION_SECRET is not
// configured (or is too short), OAuth login is disabled instead of signing
// sessions with a value that is visible in the source code.
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const OAUTH_SESSION_SECRET = process.env.OAUTH_SESSION_SECRET;

// Callback URL is pinned to the production domain. It is never derived from
// request headers (host / x-forwarded-host), so a spoofed Host header cannot
// redirect the authorization code to another origin.
const SITE_ORIGIN = 'https://www.dequan-m.com';
const REDIRECT_URI = `${SITE_ORIGIN}/api/oauth/callback`;

type VercelRequest = {
  method: string;
  headers: {
    cookie?: string;
    [key: string]: string | string[] | undefined;
  };
};

type VercelResponse = {
  status: (code: number) => VercelResponse;
  send: (body: string) => VercelResponse;
  redirect: (status: number, url: string) => void;
  setHeader: (key: string, value: string | string[]) => VercelResponse;
  end: () => VercelResponse;
};

function isConfigured() {
  return Boolean(
    GOOGLE_CLIENT_ID &&
      GOOGLE_CLIENT_SECRET &&
      OAUTH_SESSION_SECRET &&
      OAUTH_SESSION_SECRET.length >= 32
  );
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', SITE_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).send('Method Not Allowed');
  }

  if (!isConfigured()) {
    // Generic message only: do not reveal which setting is missing.
    console.error('OAuth authorize unavailable');
    return res.status(503).send('登入服務暫時無法使用，請稍後再試');
  }

  try {
    const state = crypto.randomBytes(32).toString('hex');
    const nonce = crypto.randomBytes(32).toString('hex');

    // Set state and nonce in cookies
    res.setHeader('Set-Cookie', [
      `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=300`,
      `oauth_nonce=${nonce}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=300`,
    ]);

    const oauthClient = new OAuth2Client({
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      redirectUri: REDIRECT_URI,
    });

    const authUrl = oauthClient.generateAuthUrl({
      scope: ['openid', 'profile', 'email'],
      access_type: 'offline',
      state,
      nonce,
      prompt: 'select_account',
    });

    return res.redirect(302, authUrl);
  } catch (err) {
    console.error('OAuth authorize error');
    return res.status(503).send('登入服務暫時無法使用，請稍後再試');
  }
}
