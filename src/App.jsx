import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Brand from './components/Brand.jsx';
import { Avatar } from './components/ui.jsx';
import { loadSession, saveSession } from './lib/api.js';
import Login from './pages/Login.jsx';
import ManagerDashboard from './pages/ManagerDashboard.jsx';
import ReviewForm from './pages/ReviewForm.jsx';
import Timeline from './pages/Timeline.jsx';

export default function App() {
  const [session, setSession] = useState(loadSession);
  const update = (next) => {
    saveSession(next);
    setSession(next);
  };
  if (!session) return <Login onLogin={update} />;
  const { user } = session;
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/">
            <Brand />
          </Link>
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold">{user.full_name}</p>
              <p className="text-xs text-slate-500">{user.job_title}</p>
            </div>
            <Avatar name={user.full_name} />
            <button className="btn-ghost !px-3" aria-label="Sign out" onClick={() => update(null)}>
              <LogOut size={16} /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          {user.role === 'manager' ? (
            <>
              <Route path="/" element={<ManagerDashboard />} />
              <Route path="/review/:employeeId/:month" element={<ReviewForm />} />
            </>
          ) : (
            <Route path="/" element={<Timeline />} />
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
