import { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { categories, locations } from '../utils/dummyData';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Shield, Users, Package, AlertTriangle, Trash2, Ban,
  TrendingUp, MapPin, Eye, BarChart3, PieChart, Activity,
} from 'lucide-react';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
);

const chartOptions = (isDark) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: isDark ? 'rgba(26,26,46,0.95)' : 'rgba(255,255,255,0.95)',
      titleColor: isDark ? '#e2e8f0' : '#1e293b',
      bodyColor: isDark ? '#94a3b8' : '#64748b',
      borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
      borderWidth: 1,
      cornerRadius: 12,
      padding: 12,
    },
  },
  scales: {
    x: {
      ticks: { color: isDark ? '#64748b' : '#94a3b8', font: { size: 11 } },
      grid: { color: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)' },
    },
    y: {
      ticks: { color: isDark ? '#64748b' : '#94a3b8', font: { size: 11 } },
      grid: { color: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)' },
    },
  },
});

const doughnutOptions = (isDark) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: { color: isDark ? '#94a3b8' : '#64748b', padding: 16, font: { size: 11 }, usePointStyle: true },
    },
    tooltip: {
      backgroundColor: isDark ? 'rgba(26,26,46,0.95)' : 'rgba(255,255,255,0.95)',
      titleColor: isDark ? '#e2e8f0' : '#1e293b',
      bodyColor: isDark ? '#94a3b8' : '#64748b',
      borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
      borderWidth: 1, cornerRadius: 12, padding: 12,
    },
  },
  cutout: '65%',
});

export default function AdminPanel() {
  const { getAllUsers, blockUser, isAdmin } = useAuth();
  const { items, deleteItem } = useData();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const users = useMemo(() => getAllUsers(), [getAllUsers]);

  // Analytics data
  const categoryData = useMemo(() => {
    const counts = {};
    items.forEach(item => {
      const cat = categories.find(c => c.id === item.category);
      const label = cat ? cat.label : item.category;
      counts[label] = (counts[label] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort(([, a], [, b]) => b - a).slice(0, 8);
    return {
      labels: sorted.map(([k]) => k),
      datasets: [{
        data: sorted.map(([, v]) => v),
        backgroundColor: [
          'rgba(0,212,255,0.7)', 'rgba(124,58,237,0.7)', 'rgba(168,85,247,0.7)',
          'rgba(16,185,129,0.7)', 'rgba(244,63,94,0.7)', 'rgba(245,158,11,0.7)',
          'rgba(6,182,212,0.7)', 'rgba(236,72,153,0.7)',
        ],
        borderRadius: 8,
        borderWidth: 0,
      }],
    };
  }, [items]);

  const locationData = useMemo(() => {
    const counts = {};
    items.forEach(item => {
      const loc = locations.find(l => l.id === item.location);
      const label = loc ? loc.label : item.location;
      counts[label] = (counts[label] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort(([, a], [, b]) => b - a).slice(0, 6);
    return {
      labels: sorted.map(([k]) => k),
      datasets: [{
        data: sorted.map(([, v]) => v),
        backgroundColor: [
          'rgba(0,212,255,0.8)', 'rgba(124,58,237,0.8)', 'rgba(168,85,247,0.8)',
          'rgba(16,185,129,0.8)', 'rgba(244,63,94,0.8)', 'rgba(245,158,11,0.8)',
        ],
        borderWidth: 0,
      }],
    };
  }, [items]);

  const weeklyTrend = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Lost',
        data: [3, 2, 4, 1, 5, 2, 3],
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244,63,94,0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#f43f5e',
      },
      {
        label: 'Found',
        data: [2, 3, 2, 3, 4, 1, 2],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#10b981',
      },
    ],
  };

  const trendOptions = {
    ...chartOptions(isDark),
    plugins: {
      ...chartOptions(isDark).plugins,
      legend: {
        position: 'top',
        labels: { color: isDark ? '#94a3b8' : '#64748b', usePointStyle: true, padding: 20, font: { size: 12 } },
      },
    },
  };

  const adminStats = [
    { label: 'Total Items', value: items.length, icon: Package, color: '#00d4ff', bg: 'rgba(0,212,255,0.1)' },
    { label: 'Active Users', value: users.length, icon: Users, color: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
    { label: 'Lost Items', value: items.filter(i => i.type === 'lost').length, icon: AlertTriangle, color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
    { label: 'Resolved', value: items.filter(i => i.status === 'resolved').length, icon: Shield, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'posts', label: 'All Posts', icon: Package },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'reports', label: 'Analytics', icon: Activity },
  ];

  const getCategoryIcon = (id) => categories.find(c => c.id === id)?.icon || '📦';
  const getLocationLabel = (id) => locations.find(l => l.id === id)?.label || id;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px 60px' }}>
      {/* Header */}
      <div className="animate-slide-up" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <Shield size={24} style={{ color: '#f43f5e' }} />
          <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.5rem', fontWeight: 700 }}>
            Admin Panel
          </h1>
        </div>
        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
          Manage posts, users, and view campus analytics.
        </p>
      </div>

      {/* Stats */}
      <div className="stagger-children" style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16, marginBottom: 28,
      }}>
        {adminStats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass card-hover animate-slide-up" style={{ padding: '22px 20px', borderRadius: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500, marginBottom: 8 }}>{stat.label}</p>
                  <p style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Poppins, sans-serif', color: stat.color }}>{stat.value}</p>
                </div>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={20} style={{ color: stat.color }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 4, marginBottom: 24, overflowX: 'auto',
        borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
      }}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 20px', border: 'none', cursor: 'pointer',
                background: 'transparent', fontSize: '0.875rem', fontWeight: 600,
                color: activeTab === tab.id ? '#00d4ff' : '#64748b',
                borderBottom: activeTab === tab.id ? '2px solid #00d4ff' : '2px solid transparent',
                transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap',
              }}>
              <Icon size={16} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24 }}>
          {/* Weekly Trend */}
          <div className="glass animate-slide-up" style={{ padding: 28, borderRadius: 20 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} style={{ color: '#00d4ff' }} /> Weekly Trend
            </h3>
            <div style={{ height: 280 }}>
              <Line data={weeklyTrend} options={trendOptions} />
            </div>
          </div>

          {/* Hotspot Locations */}
          <div className="glass animate-slide-up" style={{ padding: 28, borderRadius: 20, animationDelay: '0.1s' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={18} style={{ color: '#a855f7' }} /> Hotspot Locations
            </h3>
            <div style={{ height: 280 }}>
              <Doughnut data={locationData} options={doughnutOptions(isDark)} />
            </div>
          </div>
        </div>
      )}

      {/* Posts Tab */}
      {activeTab === 'posts' && (
        <div className="glass animate-slide-up" style={{ borderRadius: 20, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}` }}>
                  {['Item', 'Type', 'Category', 'Location', 'Status', 'Date', 'Actions'].map(h => (
                    <th key={h} style={{
                      padding: '14px 18px', textAlign: 'left', fontSize: '0.75rem',
                      fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id} style={{
                    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'}`,
                    transition: 'background 0.15s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span>{getCategoryIcon(item.category)}</span>
                        <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{item.title}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                        {item.type.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '12px 18px', fontSize: '0.85rem', color: '#94a3b8' }}>
                      {categories.find(c => c.id === item.category)?.label || item.category}
                    </td>
                    <td style={{ padding: '12px 18px', fontSize: '0.85rem', color: '#94a3b8' }}>
                      {getLocationLabel(item.location)}
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      <span className={`badge ${item.status === 'resolved' ? 'badge-matched' : 'badge-pending'}`}>
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '12px 18px', fontSize: '0.85rem', color: '#94a3b8' }}>
                      {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      <button onClick={() => { deleteItem(item.id); addToast('Post removed', 'success'); }}
                        style={{
                          width: 34, height: 34, borderRadius: 8,
                          background: 'rgba(244,63,94,0.1)', border: 'none',
                          cursor: 'pointer', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', color: '#f43f5e', transition: 'all 0.2s',
                        }}
                        title="Remove post"
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(244,63,94,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(244,63,94,0.1)'}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="glass animate-slide-up" style={{ borderRadius: 20, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}` }}>
                  {['User', 'Email', 'Role', 'Department', 'Joined', 'Status', 'Actions'].map(h => (
                    <th key={h} style={{
                      padding: '14px 18px', textAlign: 'left', fontSize: '0.75rem',
                      fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{
                    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'}`,
                    transition: 'background 0.15s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: 10,
                          background: `linear-gradient(135deg, hsl(${u.name?.charCodeAt(0) * 3 || 0}, 70%, 50%), hsl(${(u.name?.charCodeAt(0) * 3 || 0) + 40}, 70%, 50%))`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontWeight: 700, fontSize: '0.75rem',
                        }}>{u.name?.charAt(0)?.toUpperCase()}</div>
                        <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 18px', fontSize: '0.85rem', color: '#94a3b8' }}>{u.email}</td>
                    <td style={{ padding: '12px 18px' }}>
                      <span style={{
                        fontSize: '0.7rem', padding: '3px 10px', borderRadius: 999,
                        background: u.role === 'admin' ? 'rgba(244,63,94,0.12)' : 'rgba(0,212,255,0.1)',
                        color: u.role === 'admin' ? '#fb7185' : '#22d3ee', fontWeight: 600, textTransform: 'uppercase',
                      }}>{u.role}</span>
                    </td>
                    <td style={{ padding: '12px 18px', fontSize: '0.85rem', color: '#94a3b8' }}>{u.department}</td>
                    <td style={{ padding: '12px 18px', fontSize: '0.85rem', color: '#94a3b8' }}>
                      {new Date(u.joinedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      <span style={{
                        fontSize: '0.7rem', padding: '3px 10px', borderRadius: 999,
                        background: u.blocked ? 'rgba(244,63,94,0.12)' : 'rgba(16,185,129,0.12)',
                        color: u.blocked ? '#fb7185' : '#34d399', fontWeight: 600,
                      }}>{u.blocked ? 'BLOCKED' : 'ACTIVE'}</span>
                    </td>
                    <td style={{ padding: '12px 18px' }}>
                      {u.role !== 'admin' && (
                        <button onClick={() => { blockUser(u.id); addToast(u.blocked ? `${u.name} unblocked` : `${u.name} blocked`, u.blocked ? 'success' : 'warning'); }}
                          style={{
                            width: 34, height: 34, borderRadius: 8,
                            background: u.blocked ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                            border: 'none', cursor: 'pointer', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            color: u.blocked ? '#10b981' : '#f59e0b', transition: 'all 0.2s',
                          }} title={u.blocked ? 'Unblock' : 'Block'}>
                          <Ban size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'reports' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24 }}>
          <div className="glass animate-slide-up" style={{ padding: 28, borderRadius: 20 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <BarChart3 size={18} style={{ color: '#00d4ff' }} /> Most Lost Categories
            </h3>
            <div style={{ height: 300 }}>
              <Bar data={categoryData} options={chartOptions(isDark)} />
            </div>
          </div>

          <div className="glass animate-slide-up" style={{ padding: 28, borderRadius: 20, animationDelay: '0.1s' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <PieChart size={18} style={{ color: '#a855f7' }} /> Location Distribution
            </h3>
            <div style={{ height: 300 }}>
              <Doughnut data={locationData} options={doughnutOptions(isDark)} />
            </div>
          </div>

          <div className="glass animate-slide-up" style={{ padding: 28, borderRadius: 20, animationDelay: '0.15s', gridColumn: '1 / -1' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={18} style={{ color: '#10b981' }} /> Weekly Lost vs Found Trend
            </h3>
            <div style={{ height: 300 }}>
              <Line data={weeklyTrend} options={trendOptions} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
