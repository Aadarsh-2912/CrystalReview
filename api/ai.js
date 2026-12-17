import { checkProgress, draftComment, suggestGoal } from '../server-lib/ai.js';
import { getDb } from '../server-lib/db.js';
import { HttpError, route } from '../server-lib/http.js';
import { getEmployee, goalFor, notesFor } from '../server-lib/records.js';
import * as v from '../server-lib/validate.js';

export default route(
  {
    POST: async ({ body }) => {
      const month = v.month(body.month);
      const db = getDb();
      const employee = await getEmployee(db, body.employeeId);
      const comment = v.text(body.comment, 'Comment', 2000, { optional: body.action !== 'goal' });
      if (body.action === 'goal') return suggestGoal({ employee, comment });

      const notes = await notesFor(db, employee.id, month);
      if (body.action === 'draft') {
        if (!notes.length) throw new HttpError(400, 'Add at least one note for this month first');
        return draftComment({ employee, notes });
      }
      if (body.action === 'progress') {
        const goal = await goalFor(db, employee.id, v.previousMonth(month));
        if (!goal) throw new HttpError(400, 'No goal was set last month');
        return checkProgress({ employee, goal: goal.body, notes, comment });
      }
      throw new HttpError(400, 'Unknown action');
    },
  },
  { role: 'manager' },
);
