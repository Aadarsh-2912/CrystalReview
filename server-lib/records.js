import { HttpError } from './http.js';

export async function getEmployee(db, id) {
  const [employee] = await db.list('employees', { id: String(id || ''), role: 'employee' });
  if (!employee) throw new HttpError(404, 'Employee not found');
  return employee;
}

export async function notesFor(db, employeeId, month) {
  const all = await db.list('notes', { employee_id: employeeId });
  return all
    .filter((n) => n.note_date.startsWith(month))
    .sort((a, b) => a.note_date.localeCompare(b.note_date) || String(a.created_at).localeCompare(String(b.created_at)));
}

export async function goalFor(db, employeeId, month) {
  const [goal] = await db.list('goals', { employee_id: employeeId, review_month: `${month}-01` });
  return goal || null;
}
