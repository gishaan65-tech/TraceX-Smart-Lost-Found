import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { categories, locations } from '../utils/dummyData';
import { Heart, MapPin, Calendar, Tag, Trash2, Bookmark } from 'lucide-react';

export default function SavedItems() {
  const { user } = useAuth();
  const { items, toggleSave } = useData();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const savedItems = useMemo(() =>
    items.filter(i => (i.savedBy || []).includes(user?.id)),
    [items, user]
  );

  const getCategoryIcon = (id) => categories.find(c => c.id === id)?.icon || '📦';
  const getLocationLabel = (id) => locations.find(l => l.id === id)?.label || id;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px 60px' }}>
      <div className="animate-slide-up" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <Bookmark size={24} style={{ color: '#00d4ff' }} />
          <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.5rem', fontWeight: 700 }}>
            Saved Items
          </h1>
        </div>
        <p style={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.9rem' }}>
          Your watchlist — {savedItems.length} item{savedItems.length !== 1 ? 's' : ''} saved
        </p>
      </div>

      {savedItems.length > 0 ? (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 20,
        }}>
          {savedItems.map((item, i) => (
            <div key={item.id} className="glass card-hover animate-slide-up" style={{
              borderRadius: 18, overflow: 'hidden',
              animationDelay: `${i * 0.06}s`,
            }}>
              <div style={{
                height: 140,
                background: `linear-gradient(135deg, ${
                  item.type === 'lost'
                    ? 'rgba(244,63,94,0.08), rgba(244,63,94,0.02)'
                    : 'rgba(16,185,129,0.08), rgba(16,185,129,0.02)'
                })`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative',
                borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}`,
              }}>
                <span style={{ fontSize: '2.5rem' }}>{getCategoryIcon(item.category)}</span>
                <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}
                  style={{ position: 'absolute', top: 12, left: 12 }}>
                  {item.type.toUpperCase()}
                </span>
                <button onClick={() => { toggleSave(item.id, user.id); addToast('Removed from watchlist', 'info'); }}
                  style={{
                    position: 'absolute', top: 12, right: 12,
                    width: 34, height: 34, borderRadius: 10,
                    background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.2)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#f43f5e', transition: 'all 0.2s',
                  }}>
                  <Trash2 size={14} />
                </button>
              </div>
              <Link to={`/item/${item.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ padding: '16px 18px' }}>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 8 }}>{item.title}</h3>
                  <p style={{
                    fontSize: '0.8rem', color: isDark ? '#94a3b8' : '#64748b',
                    lineHeight: 1.6, marginBottom: 12,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>
                    {item.description}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={12} /> {getLocationLabel(item.location)}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={12} /> {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass" style={{
          padding: 60, borderRadius: 24, textAlign: 'center',
        }}>
          <Heart size={48} style={{ color: '#64748b', margin: '0 auto 16px', opacity: 0.3 }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>No saved items</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 24 }}>
            Tap the heart icon on any item to add it to your watchlist.
          </p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary ripple" style={{ borderRadius: 12 }}>
            <span>Browse Items</span>
          </button>
        </div>
      )}
    </div>
  );
}
