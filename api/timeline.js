import { getDb } from '../server-lib/db.js';
import { route } from '../server-lib/http.js';

// An employee can only ever read their own rows: the id comes from the signed token. Notes are never returned.
export default route(
  {
    GET: async ({ user }) => {
      const db = getDb();
      const [reviews, goals] = await Promise.all([
        db.list('reviews', { employee_id: user.id }),
        db.list('goals', { employee_id: user.id }),
      ]);
      return {
        reviews: reviews
          .sort((a, b) => b.review_month.localeCompare(a.review_month))
          .map(({ review_month, output_quality, attendance, teamwork, comment }) => {
            const goal = goals.find((g) => g.review_month === review_month);
            return {
              month: review_month.slice(0, 7),
              output_quality,
              attendance,
              teamwork,
              comment,
              goal: goal ? { body: goal.body, status: goal.status, evidence: goal.evidence } : null,
            };
          }),
      };
    },
  },
  { role: 'employee' },
);
