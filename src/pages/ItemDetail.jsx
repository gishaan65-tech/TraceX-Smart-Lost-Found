import { useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { categories, locations } from '../utils/dummyData';
import { computeScamScore } from '../utils/matching';
import {
  ArrowLeft, Heart, MessageSquare, MapPin, Calendar, Clock,
  Tag, AlertTriangle, Shield, User, Share2,
} from 'lucide-react';

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { items, toggleSave, getMatches, createChat } = useData();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const item = items.find(i => i.id === id);
  const matches = useMemo(() => item ? getMatches(id) : [], [id, item, getMatches]);
  const scamScore = useMemo(() => item ? computeScamScore(item, { joinedAt: '2025-06-01' }) : 0, [item]);

  if (!item) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
        <AlertTriangle size={48} style={{ color: '#f43f5e', margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8 }}>Item Not Found</h2>
        <p style={{ color: '#64748b', marginBottom: 24 }}>This item may have been removed or resolved.</p>
        <button onClick={() => navigate('/dashboard')} className="btn-primary ripple" style={{ borderRadius: 12 }}>
          <span>Back to Dashboard</span>
        </button>
      </div>
    );
  }

  const getCategoryLabel = (cid) => categories.find(c => c.id === cid)?.label || cid;
  const getCategoryIcon = (cid) => categories.find(c => c.id === cid)?.icon || '📦';
  const getLocationLabel = (lid) => locations.find(l => l.id === lid)?.label || lid;
  const isSaved = (item.savedBy || []).includes(user?.id);

  const handleChat = () => {
    if (item.userId === user.id) {
      addToast("You can't chat with yourself!", 'warning');
      return;
    }
    const chatId = createChat(user.id, item.userId, item.id);
    navigate(`/chat/${chatId}`);
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px 60px' }}>
      {/* Back button */}
      <button onClick={() => navigate(-1)} className="animate-fade-in"
        style={{
          display: 'flex', alignItems: 'center', gap: 6, background: 'none',
          border: 'none', cursor: 'pointer', color: isDark ? '#94a3b8' : '#64748b',
          fontSize: '0.9rem', marginBottom: 24, padding: 0,
        }}>
        <ArrowLeft size={18} /> Back
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
        {/* Main Card */}
        <div className="glass animate-slide-up" style={{ borderRadius: 24, overflow: 'hidden' }}>
          {/* Image / Placeholder */}
          <div style={{
            height: 280,
            background: `linear-gradient(135deg, ${
              item.type === 'lost'
                ? 'rgba(244,63,94,0.06), rgba(124,58,237,0.06)'
                : 'rgba(16,185,129,0.06), rgba(0,212,255,0.06)'
            })`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
          }}>
            {item.image ? (
              <img src={item.image} alt={item.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: '5rem' }}>{getCategoryIcon(item.category)}</span>
            )}
            <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}
              style={{ position: 'absolute', top: 20, left: 20, fontSize: '0.8rem', padding: '6px 14px' }}>
              {item.type.toUpperCase()}
            </span>
            {item.status === 'resolved' && (
              <span className="badge badge-matched"
                style={{ position: 'absolute', top: 20, right: 20, fontSize: '0.8rem', padding: '6px 14px' }}>
                RESOLVED ✓
              </span>
            )}
          </div>

          {/* Content */}
          <div style={{ padding: '28px 32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 12 }}>
              <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.5rem', fontWeight: 700 }}>
                {item.title}
              </h1>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => { toggleSave(item.id, user.id); addToast(isSaved ? 'Removed from saved' : 'Added to saved', 'info'); }}
                  style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    border: 'none', cursor: 'pointer', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s',
                  }}>
                  <Heart size={20} fill={isSaved ? '#f43f5e' : 'none'} stroke={isSaved ? '#f43f5e' : (isDark ? '#94a3b8' : '#64748b')} />
                </button>
                <button onClick={() => { navigator.clipboard.writeText(window.location.href); addToast('Link copied!', 'success'); }}
                  style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    border: 'none', cursor: 'pointer', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', color: isDark ? '#94a3b8' : '#64748b',
                  }}>
                  <Share2 size={20} />
                </button>
              </div>
            </div>

            <p style={{
              fontSize: '0.95rem', color: isDark ? '#94a3b8' : '#64748b',
              lineHeight: 1.8, marginBottom: 24,
            }}>
              {item.description}
            </p>

            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
                {item.tags.map((tag, i) => (
                  <span key={i} style={{
                    fontSize: '0.8rem', padding: '5px 14px', borderRadius: 999,
                    background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                    color: isDark ? '#94a3b8' : '#64748b', display: 'flex', alignItems: 'center', gap: 4,
                  }}>
                    <Tag size={12} /> {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Meta Info */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 16, padding: 20, borderRadius: 16,
              background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
              marginBottom: 24,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(0,212,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={16} style={{ color: '#00d4ff' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Location</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{getLocationLabel(item.location)}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(124,58,237,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={16} style={{ color: '#a855f7' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Date</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{new Date(item.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Clock size={16} style={{ color: '#10b981' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Time</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{item.time || 'Not specified'}</div>
                </div>
              </div>
            </div>

            {/* Scam Score */}
            <div style={{
              padding: '14px 20px', borderRadius: 14, marginBottom: 24,
              background: scamScore > 50 ? 'rgba(244,63,94,0.06)' : scamScore > 25 ? 'rgba(245,158,11,0.06)' : 'rgba(16,185,129,0.06)',
              border: `1px solid ${scamScore > 50 ? 'rgba(244,63,94,0.15)' : scamScore > 25 ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Shield size={18} style={{ color: scamScore > 50 ? '#f43f5e' : scamScore > 25 ? '#f59e0b' : '#10b981' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>
                  Trust Score: <strong>{100 - scamScore}%</strong>
                </span>
              </div>
              <span style={{
                fontSize: '0.75rem', padding: '4px 12px', borderRadius: 999,
                background: scamScore > 50 ? 'rgba(244,63,94,0.15)' : scamScore > 25 ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)',
                color: scamScore > 50 ? '#fb7185' : scamScore > 25 ? '#fbbf24' : '#34d399',
                fontWeight: 600,
              }}>
                {scamScore > 50 ? 'High Risk' : scamScore > 25 ? 'Medium Risk' : 'Low Risk'}
              </span>
            </div>

            {/* Action Buttons */}
            {item.userId !== user?.id && item.status !== 'resolved' && (
              <button onClick={handleChat} className="btn-primary ripple"
                style={{ width: '100%', padding: '14px', borderRadius: 14 }}>
                <span><MessageSquare size={18} /> Contact {item.type === 'lost' ? 'Owner' : 'Finder'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Matches Section */}
        {matches.length > 0 && (
          <div className="glass animate-slide-up" style={{ borderRadius: 24, padding: '28px 32px', animationDelay: '0.15s' }}>
            <h3 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.15rem', fontWeight: 700, marginBottom: 20 }}>
              🎯 Potential Matches <span style={{ color: '#00d4ff' }}>({matches.length})</span>
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {matches.map(match => (
                <Link key={match.item.id} to={`/item/${match.item.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="card-hover" style={{
                    padding: '16px 18px', borderRadius: 16,
                    background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    display: 'flex', alignItems: 'center', gap: 14,
                  }}>
                    <span style={{ fontSize: '1.75rem' }}>{getCategoryIcon(match.item.category)}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>
                        {match.item.title}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {match.reasons.map((r, i) => (
                          <span key={i} style={{
                            fontSize: '0.7rem', padding: '2px 10px', borderRadius: 999,
                            background: 'rgba(0,212,255,0.08)', color: '#22d3ee', fontWeight: 500,
                          }}>{r}</span>
                        ))}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{
                        fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Poppins, sans-serif',
                        color: match.score >= 60 ? '#10b981' : match.score >= 30 ? '#fbbf24' : '#94a3b8',
                      }}>{match.score}%</div>
                      <div className="match-bar" style={{ width: 70, marginTop: 6 }}>
                        <div className="match-bar-fill" style={{ width: `${match.score}%` }} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
