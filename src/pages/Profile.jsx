import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  User, Mail, Phone, Building, Calendar, Edit3, Save,
  Package, Heart, MessageSquare, Shield, Award,
} from 'lucide-react';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { items } = useData();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    department: user?.department || '',
  });

  const userItems = items.filter(i => i.userId === user?.id);
  const lostCount = userItems.filter(i => i.type === 'lost').length;
  const foundCount = userItems.filter(i => i.type === 'found').length;
  const resolvedCount = userItems.filter(i => i.status === 'resolved').length;
  const savedCount = items.filter(i => (i.savedBy || []).includes(user?.id)).length;

  const handleSave = () => {
    updateProfile(form);
    setEditing(false);
    addToast('Profile updated successfully!', 'success');
  };

  const profileStats = [
    { label: 'Items Posted', value: userItems.length, icon: Package, color: '#00d4ff' },
    { label: 'Lost Reports', value: lostCount, icon: Shield, color: '#f43f5e' },
    { label: 'Found Reports', value: foundCount, icon: Award, color: '#10b981' },
    { label: 'Resolved', value: resolvedCount, icon: Heart, color: '#a855f7' },
  ];

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px 60px' }}>
      {/* Profile Header */}
      <div className="glass animate-slide-up" style={{
        borderRadius: 24, overflow: 'hidden', marginBottom: 24,
      }}>
        {/* Banner */}
        <div style={{
          height: 140, position: 'relative',
          background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(124,58,237,0.2), rgba(168,85,247,0.15))',
        }}>
          <div className="orb orb-cyan" style={{ width: 200, height: 200, top: -60, right: -40, opacity: 0.2 }} />
          <div className="orb orb-purple" style={{ width: 150, height: 150, bottom: -40, left: 20, opacity: 0.2 }} />
        </div>

        {/* Profile Info */}
        <div style={{ padding: '0 32px 32px', position: 'relative' }}>
          {/* Avatar */}
          <div style={{
            width: 90, height: 90, borderRadius: 22, marginTop: -45,
            background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', fontWeight: 800, color: 'white',
            border: `4px solid ${isDark ? '#0a0a0f' : '#f1f5f9'}`,
            boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 16, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: 4 }}>
                {user?.name}
              </h1>
              <p style={{ color: '#64748b', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Mail size={14} /> {user?.email}
              </p>
              <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
                <span style={{
                  fontSize: '0.75rem', padding: '4px 12px', borderRadius: 999,
                  background: user?.role === 'admin' ? 'rgba(244,63,94,0.12)' : 'rgba(0,212,255,0.1)',
                  color: user?.role === 'admin' ? '#fb7185' : '#22d3ee', fontWeight: 600,
                  textTransform: 'uppercase',
                }}>
                  {user?.role}
                </span>
                {user?.department && (
                  <span style={{
                    fontSize: '0.75rem', padding: '4px 12px', borderRadius: 999,
                    background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4,
                  }}>
                    <Building size={12} /> {user.department}
                  </span>
                )}
              </div>
            </div>
            <button onClick={() => editing ? handleSave() : setEditing(true)}
              className={editing ? 'btn-primary ripple' : 'btn-secondary'}
              style={{ borderRadius: 12, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem' }}>
              {editing ? <><Save size={16} /> Save</> : <><Edit3 size={16} /> Edit Profile</>}
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16, marginBottom: 24,
      }}>
        {profileStats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass card-hover animate-slide-up" style={{
              padding: '20px', borderRadius: 16, textAlign: 'center',
              animationDelay: `${i * 0.08}s`,
            }}>
              <Icon size={22} style={{ color: stat.color, margin: '0 auto 10px' }} />
              <div style={{
                fontFamily: 'Poppins, sans-serif', fontSize: '1.5rem',
                fontWeight: 800, color: stat.color,
              }}>{stat.value}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Edit Form */}
      {editing && (
        <div className="glass animate-scale-in" style={{ padding: 32, borderRadius: 20, marginBottom: 24 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20 }}>Edit Profile</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8, color: '#94a3b8' }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="input-glass" style={{ paddingLeft: 42 }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8, color: '#94a3b8' }}>Phone Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="input-glass" style={{ paddingLeft: 42 }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8, color: '#94a3b8' }}>Department</label>
              <div style={{ position: 'relative' }}>
                <Building size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input type="text" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                  className="input-glass" style={{ paddingLeft: 42 }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Info */}
      <div className="glass animate-slide-up" style={{ padding: 28, borderRadius: 20, animationDelay: '0.2s' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20 }}>Account Details</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { icon: Mail, label: 'Email', value: user?.email },
            { icon: Phone, label: 'Phone', value: user?.phone || 'Not set' },
            { icon: Building, label: 'Department', value: user?.department || 'Not specified' },
            { icon: Calendar, label: 'Member Since', value: user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A' },
            { icon: Shield, label: 'Role', value: user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '12px 16px', borderRadius: 12,
                background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: 'rgba(0,212,255,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={16} style={{ color: '#00d4ff' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{item.value}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
