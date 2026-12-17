import { getDb } from '../server-lib/db.js';
import { route } from '../server-lib/http.js';
import * as v from '../server-lib/validate.js';

export default route(
  {
    GET: async ({ query }) => {
      const month = v.month(query.month);
      const db = getDb();
      const [employees, reviews, notes] = await Promise.all([
        db.list('employees', { role: 'employee' }),
        db.list('reviews', { review_month: `${month}-01` }),
        db.list('notes'),
      ]);
      return {
        team: employees
          .sort((a, b) => a.full_name.localeCompare(b.full_name))
          .map((e) => {
            const review = reviews.find((r) => r.employee_id === e.id);
            return {
              id: e.id,
              full_name: e.full_name,
              job_title: e.job_title,
              noteCount: notes.filter((n) => n.employee_id === e.id && n.note_date.startsWith(month)).length,
              average: review ? (review.output_quality + review.attendance + review.teamwork) / 3 : null,
            };
          }),
      };
    },
  },
  { role: 'manager' },
);
