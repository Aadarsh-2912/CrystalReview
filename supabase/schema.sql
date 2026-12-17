create table employees (
  id         text primary key,
  username   text unique not null,
  full_name  text not null,
  role       text not null check (role in ('manager','employee')),
  job_title  text
);

create table reviews (
  id              uuid primary key default gen_random_uuid(),
  employee_id     text not null references employees(id),
  manager_id      text not null references employees(id),
  review_month    date not null check (extract(day from review_month) = 1),
  output_quality  smallint not null check (output_quality between 1 and 5),
  attendance      smallint not null check (attendance between 1 and 5),
  teamwork        smallint not null check (teamwork between 1 and 5),
  comment         text not null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (employee_id, review_month)
);

-- Feature 2: evidence log
create table notes (
  id           uuid primary key default gen_random_uuid(),
  employee_id  text not null references employees(id),
  manager_id   text not null references employees(id),
  note_date    date not null,
  body         text not null,
  created_at   timestamptz not null default now()
);
create index notes_employee_date on notes (employee_id, note_date);

-- Feature 4: goal follow-through. review_month is the month the goal was set in.
create table goals (
  id            uuid primary key default gen_random_uuid(),
  employee_id   text not null references employees(id),
  review_month  date not null check (extract(day from review_month) = 1),
  body          text not null,
  status        text not null default 'open' check (status in ('open','met','partly','missed')),
  evidence      text,
  unique (employee_id, review_month)
);

-- No public policies: only the server (service-role key) can read or write.
alter table employees enable row level security;
alter table reviews   enable row level security;
alter table notes     enable row level security;
alter table goals     enable row level security;

grant select, insert, update, delete on employees, reviews, notes, goals to service_role;
