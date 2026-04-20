import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, Building, Zap } from 'lucide-react';

export default function Signup() {
  const { signup } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', department: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'IT', 'MBA', 'Other'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    const result = signup(form.name, form.email, form.password, form.department);
    setLoading(false);
    if (result.success) {
      addToast(`Welcome to TraceX, ${result.user.name}!`, 'success');
      navigate('/dashboard');
    } else {
      setError(result.error);
      addToast(result.error, 'error');
    }
  };

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <div className="animated-gradient" style={{
      minHeight: 'calc(100vh - 72px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 24px', position: 'relative', overflow: 'hidden',
    }}>
      <div className="orb orb-purple" style={{ width: 400, height: 400, top: -100, left: -100 }} />
      <div className="orb orb-cyan" style={{ width: 350, height: 350, bottom: -80, right: -80 }} />

      <div className="glass animate-scale-in" style={{
        width: '100%', maxWidth: 480, padding: '44px 40px', borderRadius: 24,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 16, margin: '0 auto 20px',
            background: 'linear-gradient(135deg, #7c3aed, #00d4ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 30px rgba(124,58,237,0.3)',
          }}>
            <Zap size={24} color="white" />
          </div>
          <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.75rem', fontWeight: 700, marginBottom: 8 }}>
            Create Account
          </h1>
          <p style={{ color: isDark ? '#94a3b8' : '#64748b', fontSize: '0.9rem' }}>
            Join TraceX and never lose track again
          </p>
        </div>

        {error && (
          <div style={{
            padding: '12px 16px', borderRadius: 12, marginBottom: 20,
            background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)',
            color: '#fb7185', fontSize: '0.85rem',
          }}>{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input type="text" value={form.name} onChange={e => update('name', e.target.value)} placeholder="John Doe" required
                className="input-glass" style={{ paddingLeft: 42 }} />
            </div>
          </div>

          {/* Email */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="you@college.edu" required
                className="input-glass" style={{ paddingLeft: 42 }} />
            </div>
          </div>

          {/* Department */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>Department</label>
            <div style={{ position: 'relative' }}>
              <Building size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b', zIndex: 1 }} />
              <select value={form.department} onChange={e => update('department', e.target.value)} required
                className="input-glass" style={{ paddingLeft: 42, cursor: 'pointer', appearance: 'none' }}>
                <option value="">Select department</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          {/* Passwords */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => update('password', e.target.value)}
                  placeholder="Min 6 chars" required className="input-glass" style={{ paddingLeft: 42 }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>Confirm</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input type={showPass ? 'text' : 'password'} value={form.confirm} onChange={e => update('confirm', e.target.value)}
                  placeholder="Re-enter" required className="input-glass" style={{ paddingLeft: 42 }} />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary ripple" disabled={loading}
            style={{ width: '100%', padding: '14px', fontSize: '1rem', borderRadius: 14, opacity: loading ? 0.7 : 1 }}>
            <span>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                  <span style={{
                    width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white', borderRadius: '50%',
                    animation: 'spin 0.6s linear infinite', display: 'inline-block',
                  }} />
                  Creating account...
                </span>
              ) : (
                <>Create Account <ArrowRight size={18} /></>
              )}
            </span>
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.9rem', color: isDark ? '#94a3b8' : '#64748b' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#00d4ff', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
}
