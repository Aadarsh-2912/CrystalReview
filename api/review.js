import { getDb } from '../server-lib/db.js';
import { HttpError, route } from '../server-lib/http.js';
import { getEmployee, goalFor, notesFor } from '../server-lib/records.js';
import * as v from '../server-lib/validate.js';

export default route(
  {
    // Everything the review form needs for one employee and month.
    GET: async ({ query }) => {
      const month = v.month(query.month);
      const db = getDb();
      const employee = await getEmployee(db, query.employeeId);
      const [[review], [previousReview], notes, goal, previousGoal] = await Promise.all([
        db.list('reviews', { employee_id: employee.id, review_month: `${month}-01` }),
        db.list('reviews', { employee_id: employee.id, review_month: `${v.previousMonth(month)}-01` }),
        notesFor(db, employee.id, month),
        goalFor(db, employee.id, month),
        goalFor(db, employee.id, v.previousMonth(month)),
      ]);
      return { employee, review: review || null, previousReview: previousReview || null, notes, goal, previousGoal };
    },
    POST: async ({ body, user }) => {
      const month = v.month(body.month);
      const db = getDb();
      const employee = await getEmployee(db, body.employeeId);
      // Validate everything before writing anything.
      const row = {
        employee_id: employee.id,
        manager_id: user.id,
        review_month: `${month}-01`,
        output_quality: v.score(body.output_quality, 'Output Quality'),
        attendance: v.score(body.attendance, 'Attendance'),
        teamwork: v.score(body.teamwork, 'Teamwork'),
        comment: v.text(body.comment, 'Comment', 2000),
        updated_at: new Date().toISOString(),
      };
      const nextGoal = v.text(body.goal, 'Goal', 300, { optional: true });
      const status = body.previousStatus || null;
      if (status && !['open', 'met', 'partly', 'missed'].includes(status)) throw new HttpError(400, 'Invalid goal status');
      const evidence = v.text(body.previousEvidence, 'Evidence', 500, { optional: true });

      const review = await db.upsert('reviews', row, ['employee_id', 'review_month']);
      const key = { employee_id: employee.id, review_month: row.review_month };
      if (nextGoal) {
        const existing = await goalFor(db, employee.id, month);
        // A reworded goal starts again as open; an unchanged one keeps its outcome.
        if (existing?.body !== nextGoal)
          await db.upsert('goals', { ...key, body: nextGoal, status: 'open', evidence: null }, ['employee_id', 'review_month']);
      } else {
        await db.remove('goals', key);
      }
      if (status) {
        await db.update(
          'goals',
          { employee_id: employee.id, review_month: `${v.previousMonth(month)}-01` },
          { status, evidence: evidence || null },
        );
      }
      return { review };
    },
  },
  { role: 'manager' },
);
