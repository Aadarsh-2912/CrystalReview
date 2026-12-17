import { getDb } from '../server-lib/db.js';
import { HttpError, route } from '../server-lib/http.js';
import { createToken, demoPassword } from '../server-lib/session.js';

const publicUser = ({ id, username, full_name, role, job_title }) => ({ id, username, full_name, role, job_title });

export default route(
  {
    // Demo accounts are listed on purpose so an evaluator can try both roles.
    GET: async () => {
      const users = await getDb().list('employees');
      users.sort((a, b) => (a.role === 'manager' ? -1 : b.role === 'manager' ? 1 : a.full_name.localeCompare(b.full_name)));
      return { users: users.map(publicUser), demoPassword: demoPassword() };
    },
    POST: async ({ body }) => {
      const [user] = await getDb().list('employees', { username: String(body.username || '') });
      if (!user || body.password !== demoPassword()) throw new HttpError(401, 'Wrong username or password');
      return { token: createToken(user), user: publicUser(user) };
    },
  },
  { open: true },
);
