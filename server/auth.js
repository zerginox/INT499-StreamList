import { OAuth2Client } from 'google-auth-library';
import { randomBytes, createHash } from 'node:crypto';

export function auth(clientId, client = new OAuth2Client(clientId)) {
  const sessions = new Map();
  return async (req, res, next) => {
    const path = req.url.split('?')[0];
    if (!path.startsWith('/api/')) return next();
    const send = (code, body) => {
      res.writeHead(code, {'Content-Type':'application/json', 'Cache-Control':'no-store'});
      res.end(JSON.stringify(body));
    };
    const now = Date.now();
    for (const [key, session] of sessions) if (session.until <= now) sessions.delete(key);
    const id = req.headers.cookie?.match(/(?:^|; *)sl_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    const active = sessions.get(id);
    if (path === '/api/session' && req.method === 'GET')
      return send(200, active || {clientId: clientId || null});
    if (path !== '/api/login' && path !== '/api/logout')
      return active ? next() : send(401, {error:'Sign in again.'});
    const secure = !!req.socket.encrypted;
    if (req.method !== 'POST' || req.headers.origin !== (secure ? 'https://' : 'http://') + req.headers.host ||
        req.headers['content-type'] !== 'application/json') return send(403, {});
    const cookie = (value, age) => res.setHeader('Set-Cookie',
      'sl_session='+value+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+age+(secure ? '; Secure' : ''));
    if (path === '/api/logout') {
      sessions.delete(id);
      cookie('', 0);
      return send(200, {});
    }
    if (!clientId) return send(503, {});
    try {
      let data = '';
      for await (const chunk of req) {
        data += chunk;
        if (data.length > 16384) return send(413, {});
      }
      const {credential} = JSON.parse(data);
      if (!credential || typeof credential !== 'string') return send(400, {});
      const ticket = await client.verifyIdToken({idToken:credential, audience:clientId});
      const {sub, exp} = ticket.getPayload();
      const until = Math.min(exp * 1000, now + 3600000);
      if (!sub || !(until > Date.now())) return send(401, {});
      const session = {user:createHash('sha256').update(sub).digest('hex'), until};
      const key = randomBytes(32).toString('hex');
      sessions.delete(id);
      sessions.set(key, session);
      cookie(key, Math.floor((until-now)/1000));
      send(200, session);
    } catch { send(401, {error:'Google verification failed.'}); }
  };
}
