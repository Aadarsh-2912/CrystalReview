import { readToken } from './session.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Wraps a { GET, POST, ... } map with auth, role check and error handling.
export function route(methods, { role, open = false } = {}) {
  return async (req, res) => {
    try {
      const action = methods[req.method];
      if (!action) throw new HttpError(405, 'Method not allowed');
      let user = null;
      if (!open) {
        user = readToken((req.headers.authorization || '').replace(/^Bearer /, ''));
        if (!user) throw new HttpError(401, 'Please sign in again');
        if (role && user.role !== role) throw new HttpError(403, 'Not allowed');
      }
      res.status(200).json(await action({ query: req.query || {}, body: req.body || {}, user }));
    } catch (e) {
      if (!e.status) console.error(e);
      res.status(e.status || 500).json({ error: e.status ? e.message : 'Something went wrong on the server' });
    }
  };
}
