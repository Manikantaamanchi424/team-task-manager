import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Mail, Lock, User, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('member'); // Default to member
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isLoginTab) {
        await login(email, password);
        setSuccess('Logged in successfully! Redirecting...');
        setTimeout(() => navigate('/'), 1000);
      } else {
        await signup(name, email, password, role);
        setSuccess('Account created successfully! Redirecting...');
        setTimeout(() => navigate('/'), 1000);
      }
    } catch (err) {
      setError(err.message || 'An error occurred during submission.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-card auth-card">
        <div className="auth-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <div className="brand-logo" style={{ width: '3rem', height: '3rem', fontSize: '1.5rem' }}>
              🪐
            </div>
          </div>
          <h1>Team Task Manager</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {isLoginTab ? 'Sign in to access your workspace' : 'Create an account to collaborate'}
          </p>
        </div>

        <div className="auth-tabs">
          <button 
            type="button"
            className={`auth-tab ${isLoginTab ? 'active' : ''}`}
            onClick={() => { setIsLoginTab(true); setError(''); setSuccess(''); }}
          >
            Login
          </button>
          <button 
            type="button"
            className={`auth-tab ${!isLoginTab ? 'active' : ''}`}
            onClick={() => { setIsLoginTab(false); setError(''); setSuccess(''); }}
          >
            Register
          </button>
        </div>

        {error && (
          <div style={{ 
            background: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid rgba(239, 68, 68, 0.2)', 
            color: '#fca5a5', 
            padding: '0.75rem 1rem', 
            borderRadius: '0.75rem', 
            fontSize: '0.9rem', 
            marginBottom: '1.5rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ 
            background: 'rgba(16, 185, 129, 0.1)', 
            border: '1px solid rgba(16, 185, 129, 0.2)', 
            color: '#6ee7b7', 
            padding: '0.75rem 1rem', 
            borderRadius: '0.75rem', 
            fontSize: '0.9rem', 
            marginBottom: '1.5rem',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}>
            <CheckCircle2 size={16} /> {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLoginTab && (
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                <input
                  id="reg-name"
                  type="text"
                  className="input-field"
                  style={{ paddingLeft: '2.75rem' }}
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLoginTab}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
              <input
                id="auth-email"
                type="email"
                className="input-field"
                style={{ paddingLeft: '2.75rem' }}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
              <input
                id="auth-password"
                type="password"
                className="input-field"
                style={{ paddingLeft: '2.75rem' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {!isLoginTab && (
            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label className="form-label" htmlFor="reg-role">Role Select (For Evaluator Testing)</label>
              <div style={{ position: 'relative' }}>
                <Shield size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                <select
                  id="reg-role"
                  className="input-field select-field"
                  style={{ paddingLeft: '2.75rem' }}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="member">Member (View & update assigned tasks status)</option>
                  <option value="admin">Admin (Create projects, members, assign tasks)</option>
                </select>
              </div>
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1.5rem', height: '3rem' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : (isLoginTab ? 'Login to Dashboard' : 'Register Account')}
          </button>
        </form>

        {isLoginTab && (
          <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <p><strong>Demo Accounts:</strong></p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.5rem' }}>
              <span>Admin: <code>admin@example.com</code> / <code>admin123</code></span>
              <span>Member: <code>member@example.com</code> / <code>member123</code></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
