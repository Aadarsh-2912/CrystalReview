import { getDb } from '../server-lib/db.js';
import { HttpError, route } from '../server-lib/http.js';
import { getEmployee } from '../server-lib/records.js';
import * as v from '../server-lib/validate.js';

export default route(
  {
    POST: async ({ body, user }) => {
      const db = getDb();
      const employee = await getEmployee(db, body.employeeId);
      const note = await db.insert('notes', {
        employee_id: employee.id,
        manager_id: user.id,
        note_date: v.noteDate(body.date),
        body: v.text(body.body, 'Note', 300),
      });
      return { note };
    },
    DELETE: async ({ query }) => {
      const gone = await getDb().remove('notes', { id: String(query.id || '') });
      if (!gone.length) throw new HttpError(404, 'Note not found');
      return { ok: true };
    },
  },
  { role: 'manager' },
);
