import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { decodeClaims } from '../lib/auth';

const formStyle: React.CSSProperties = {
  maxWidth: 340,
  margin: '40px auto',
  padding: 32,
  borderRadius: 12,
  background: '#fff',
  boxShadow: '0 2px 24px rgba(0,0,0,0.07)',
  display: 'flex',
  flexDirection: 'column',
  gap: 18,
  fontFamily: 'Inter, Arial, sans-serif',
};

const inputStyle: React.CSSProperties = {
  padding: '12px 14px',
  border: '1px solid #e0e0e0',
  borderRadius: 6,
  fontSize: 16,
  outline: 'none',
  background: '#fafbfc',
  transition: 'border 0.2s',
};

const buttonStyle: React.CSSProperties = {
  padding: '12px 0',
  border: 'none',
  borderRadius: 6,
  background: 'linear-gradient(90deg, #3b82f6 0%, #06b6d4 100%)',
  color: '#fff',
  fontWeight: 600,
  fontSize: 16,
  cursor: 'pointer',
  marginTop: 8,
  transition: 'background 0.2s',
};

const switchStyle: React.CSSProperties = {
  textAlign: 'center',
  marginTop: 10,
  color: '#888',
  fontSize: 14,
};

const titleStyle: React.CSSProperties = {
  fontWeight: 700,
  fontSize: 24,
  marginBottom: 8,
  letterSpacing: '-0.5px',
  color: '#222',
};

export const AuthForms: React.FC = () => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [form, setForm] = useState({ email: '', password: '', permission: 'staff' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    const API_URL = process.env.REACT_APP_API_URL;
    
    const endpoint =
      mode === 'signup'
        ? `${API_URL}/auth/register`
        : `${API_URL}/auth/login`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'signup'
            ? {
                user_email: form.email,
                password: form.password,
                user_permission: form.permission,
              }
            : {
                user_email: form.email,
                password: form.password,
              }
        ),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error');

      if (mode === 'signin') {
        setMsg('Signed in!');
        const acessToken = data.access_token;
        localStorage.setItem('access_token', acessToken);
        const claims = decodeClaims(acessToken);
        const role = claims?.permission;

        if (role == 'staff') {
          navigate('/bookings/staff', { replace: true });
        } else if (role == 'registrar') {
          navigate('/bookings/registrar', { replace: true });
        } else {
          navigate('/Admin', { replace: true});
        }
        // setTimeout(() => {
        //   window.location.href = '/';
        // }, 500); // Reloads and navigates to home
      } else {
        setMsg('Account created! You can now sign in.');
        setMode('signin');
      }
    } catch (err: any) {
      setMsg(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form style={formStyle} onSubmit={handleSubmit} autoComplete="off">
      <div style={titleStyle}>{mode === 'signin' ? 'Sign In' : 'Sign Up'}</div>
      <input
        style={inputStyle}
        type="email"
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        required
        autoFocus
      />
      <input
        style={inputStyle}
        type="password"
        name="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
        required
        minLength={6}
      />
      {mode === 'signup' && (
        <select
          style={inputStyle}
          name="permission"
          value={form.permission}
          onChange={handleChange}
        >
          <option value="staff">Staff</option>
          <option value="registrar">Registrar</option>
          <option value="admin">Admin</option>
        </select>
      )}
      <button style={buttonStyle} type="submit" disabled={loading}>
        {loading ? (mode === 'signin' ? 'Signing in...' : 'Signing up...') : mode === 'signin' ? 'Sign In' : 'Sign Up'}
      </button>
      {msg && (
        <div style={{ color: msg.startsWith('Signed in!') || msg.startsWith('Account created!') ? '#059669' : '#ef4444', fontSize: 14, marginTop: 6 }}>
          {msg}
        </div>
      )}
      <div style={switchStyle}>
        {mode === 'signin' ? (
          <>
            Don&apos;t have an account?{' '}
            <span
              style={{ color: '#3b82f6', cursor: 'pointer', fontWeight: 500 }}
              onClick={() => setMode('signup')}
            >
              Sign Up
            </span>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <span
              style={{ color: '#3b82f6', cursor: 'pointer', fontWeight: 500 }}
              onClick={() => setMode('signin')}
            >
              Sign In
            </span>
          </>
        )}
      </div>
    </form>
  );
};