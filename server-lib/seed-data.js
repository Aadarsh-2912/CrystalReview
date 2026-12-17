// Made-up demo data. Months are relative to `now`, so the demo never goes stale.
const NAMES = [
  'Ravi Sharma', 'Priya Nair', 'Arjun Mehta', 'Sneha Iyer', 'Imran Khan', 'Kavya Reddy', 'Rohit Das',
  'Meera Joshi', 'Vikram Singh', 'Ananya Bose', 'Suresh Pillai', 'Pooja Verma', 'Deepak Rao',
  'Farah Sheikh', 'Karan Malhotra', 'Lakshmi Menon', 'Nikhil Jain', 'Divya Kulkarni', 'Manoj Yadav', 'Ritu Chawla',
];
const TITLES = ['Warehouse Executive', 'Dispatch Coordinator', 'Refrigeration Technician', 'Accounts Associate', 'Sales Executive'];
const COMMENTS = [
  'Dispatch paperwork was accurate and handovers were clear. Response to urgent requests could be quicker.',
  'Completed the assigned maintenance checks on time and helped the team during a busy week.',
  'Good progress on daily targets. Two late arrivals affected the morning handover.',
  'Handled customer follow-ups well. Records need to be updated the same day.',
];
const GOALS = [
  'Update the dispatch sheet the same day, every day.',
  'Arrive before the morning handover all month.',
  'Close urgent requests within one working day.',
  'Show one teammate how to run the weekly temperature log.',
];
const NOTES = [
  ['Caught a temperature log gap before the client audit.', 'Arrived late twice this week, missed the morning handover.', 'Trained the new joiner on the barcode scanner.'],
  ['Cleared the pending dispatch sheets the same day.', 'Stayed back to help unload a delayed truck.'],
  ['Customer praised the quick response to a cold room breakdown.', 'Two records were updated a day late.'],
];

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

export function seedData(now = new Date()) {
  const monthStart = (back) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1));
  const employees = [
    { id: 'm01', username: 'manager', full_name: 'Neha Kapoor', role: 'manager', job_title: 'Operations Manager' },
    ...NAMES.map((full_name, i) => ({
      id: `e${pad(i + 1)}`,
      username: full_name.split(' ')[0].toLowerCase(),
      full_name,
      role: 'employee',
      job_title: TITLES[i % TITLES.length],
    })),
  ];
  const reviews = [];
  const goals = [];
  const notes = [];
  employees.slice(1).forEach((e, i) => {
    for (let back = 5; back >= 1; back--) {
      const score = (k) => 2 + ((i * 7 + back * 3 + k) % 4);
      const review_month = ymd(monthStart(back));
      reviews.push({
        employee_id: e.id, manager_id: 'm01', review_month,
        output_quality: score(0), attendance: score(1), teamwork: score(2),
        comment: COMMENTS[(i + back) % COMMENTS.length],
      });
      goals.push({
        employee_id: e.id, review_month, body: GOALS[(i + back) % GOALS.length],
        status: back === 1 ? 'open' : ['met', 'partly', 'missed'][(i + back) % 3],
        evidence: null,
      });
    }
    // Current-month notes for most people; every fourth has none, to show the empty state.
    if (i % 4 !== 3) {
      NOTES[i % NOTES.length].forEach((body, n) => {
        const day = Math.max(1, now.getUTCDate() - (NOTES[i % NOTES.length].length - n) * 3);
        const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), day));
        notes.push({ employee_id: e.id, manager_id: 'm01', note_date: ymd(d), body });
      });
    }
  });
  return { employees, reviews, goals, notes };
}
