import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

// One form handles both signup and login
export default function AuthForm() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = mode === 'signup' ? await api.signup(form) : await api.login(form);
      login(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h1 className="brand">Social</h1>
        <p className="muted">{mode === 'login' ? 'Log in to see what everyone is posting.' : 'Create an account to start posting.'}</p>

        {mode === 'signup' && (
          <input placeholder="Username" value={form.username} onChange={set('username')} required minLength={3} maxLength={20} />
        )}
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={set('password')} required minLength={6} />

        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}</button>

        <p className="muted center">
          {mode === 'login' ? "New here? " : 'Already have an account? '}
          <button type="button" className="btn-link" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </form>
    </div>
  );
}
