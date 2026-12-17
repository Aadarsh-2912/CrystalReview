import { ArrowLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import LoginShowcase from '../components/LoginShowcase.jsx';
import Status from '../components/Status.jsx';
import { Avatar } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

const ROLES = [
  { id: 'manager', title: 'Manager', text: 'Review the team' },
  { id: 'employee', title: 'Employee', text: 'See my scores' },
];

export default function Login({ onLogin }) {
  const { data, error, reload } = useLoad('login');
  const [role, setRole] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const accounts = data?.users.filter((u) => u.role === role) ?? [];

  function choose(next) {
    setRole(next);
    setUsername('');
    setPassword('');
    setShowAccounts(false);
  }

  async function signIn(id, secret) {
    setUsername(id);
    setPassword(secret);
    setBusy(true);
    try {
      const session = await api('login', { method: 'POST', body: { username: id.trim().toLowerCase(), password: secret } });
      navigate('/');
      onLogin(session);
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.25fr_1fr]">
      <LoginShowcase />
      <div className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          {/* The dark panel carries the logo on wide screens; show it here on small ones. */}
          <img src="/crystal-logo.png" alt="Crystal" className="mb-10 h-12 w-auto lg:hidden" />
          <p className="mb-8 text-sm font-semibold uppercase tracking-widest text-brand-600">CrystalReview</p>
          {!data ? (
            <Status error={error} onRetry={reload} />
          ) : !role ? (
            <>
              <h2 className="mb-5 text-2xl font-semibold text-slate-900">Sign in as</h2>
              <div className="grid grid-cols-2 gap-3">
                {ROLES.map(({ id, title, text }) => (
                  <button key={id} className="rounded-lg border border-slate-200 px-4 py-8 text-center transition-colors hover:border-brand-500 hover:bg-brand-50" onClick={() => choose(id)}>
                    <span className="block text-lg font-semibold text-slate-900">{title}</span>
                    <span className="mt-1 block text-xs text-slate-500">{text}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <button className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600" onClick={() => choose(null)}>
                <ArrowLeft size={16} /> Change role
              </button>
              <h2 className="mb-5 text-lg font-semibold text-slate-900">
                {role === 'manager' ? 'Manager' : 'Employee'} sign in
              </h2>
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  signIn(username, password);
                }}
              >
                <label className="block">
                  <span className="label">User ID</span>
                  <input className="input" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} />
                </label>
                <label className="block">
                  <span className="label">Password</span>
                  <span className="relative block">
                    <input className="input !pr-12" type={reveal ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button type="button" className="absolute inset-y-0 right-0 px-4 text-slate-500" aria-label={reveal ? 'Hide password' : 'Show password'} onClick={() => setReveal(!reveal)}>
                      {reveal ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                </label>
                <button className="btn-primary w-full" disabled={busy || !username.trim() || !password}>
                  {busy ? 'Signing in…' : 'Sign in'}
                </button>
              </form>

              <button className="btn-ghost mt-3 w-full" aria-expanded={showAccounts} onClick={() => setShowAccounts(!showAccounts)}>
                {showAccounts ? 'Hide' : 'Show'} test {role} {role === 'manager' ? 'account' : 'accounts'}
              </button>
              {showAccounts && (
                <div className="mt-3 rounded-lg border border-slate-200 p-1">
                  <p className="px-2 py-1 text-xs text-slate-500">Select an account to sign in.</p>
                  <ul className="max-h-72 overflow-y-auto">
                    {accounts.map((u) => (
                      <li key={u.id}>
                        <button className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-brand-50" disabled={busy} onClick={() => signIn(u.username, data.demoPassword)}>
                          <Avatar name={u.full_name} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{u.full_name}</span>
                            <span className="block break-all text-xs text-slate-500">
                              ID <code className="font-semibold text-slate-700">{u.username}</code> · Password{' '}
                              <code className="font-semibold text-slate-700">{data.demoPassword}</code>
                            </span>
                          </span>
                          <ChevronRight size={16} className="text-slate-400" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
          <p className="mt-8 text-xs text-slate-400">Demo · made-up data</p>
        </div>
      </div>
    </main>
  );
}
