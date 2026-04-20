import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { categories, locations } from '../utils/dummyData';
import {
  Search, Filter, Plus, Package, Eye, CheckCircle, Clock,
  MapPin, Calendar, Heart, ChevronDown, AlertTriangle, X, Tag,
} from 'lucide-react';

const tabs = [
  { id: 'all', label: 'All Items' },
  { id: 'lost', label: 'Lost' },
  { id: 'found', label: 'Found' },
  { id: 'matches', label: 'Matches' },
  { id: 'mine', label: 'My Posts' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { items, toggleSave, getAllMatches } = useData();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const allMatches = useMemo(() => getAllMatches(), [getAllMatches]);

  const stats = useMemo(() => ({
    totalLost: items.filter(i => i.type === 'lost').length,
    totalFound: items.filter(i => i.type === 'found').length,
    totalMatches: allMatches.size,
    resolved: items.filter(i => i.status === 'resolved').length,
  }), [items, allMatches]);

  const filteredItems = useMemo(() => {
    let result = items;
    if (activeTab === 'lost') result = result.filter(i => i.type === 'lost');
    if (activeTab === 'found') result = result.filter(i => i.type === 'found');
    if (activeTab === 'mine') result = result.filter(i => i.userId === user?.id);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        (i.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    if (selectedCategory) result = result.filter(i => i.category === selectedCategory);
    if (selectedLocation) result = result.filter(i => i.location === selectedLocation);
    return result;
  }, [items, activeTab, searchQuery, selectedCategory, selectedLocation, user]);

  const statCards = [
    { label: 'Lost Items', value: stats.totalLost, icon: AlertTriangle, color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
    { label: 'Found Items', value: stats.totalFound, icon: Eye, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    { label: 'Matches Found', value: stats.totalMatches, icon: CheckCircle, color: '#00d4ff', bg: 'rgba(0,212,255,0.1)' },
    { label: 'Resolved', value: stats.resolved, icon: Package, color: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
  ];

  const getCategoryLabel = (id) => categories.find(c => c.id === id)?.label || id;
  const getCategoryIcon = (id) => categories.find(c => c.id === id)?.icon || '📦';
  const getLocationLabel = (id) => locations.find(l => l.id === id)?.label || id;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px 60px' }}>
      {/* Header */}
      <div className="animate-slide-up" style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.75rem', fontWeight: 700, marginBottom: 4 }}>
          Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p style={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.925rem' }}>
          Here's what's happening on campus today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="stagger-children" style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 16, marginBottom: 32,
      }}>
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="glass card-hover animate-slide-up" style={{
              padding: '24px 20px', borderRadius: 18,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: '0.8rem', color: isDark ? '#64748b' : '#94a3b8', fontWeight: 500, marginBottom: 8 }}>
                    {card.label}
                  </p>
                  <p style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'Poppins, sans-serif', color: card.color }}>
                    {card.value}
                  </p>
                </div>
                <div style={{
                  width: 48, height: 48, borderRadius: 14, background: card.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={22} style={{ color: card.color }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search + Filters */}
      <div className="animate-slide-up" style={{ marginBottom: 24, animationDelay: '0.15s' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search items by name, description, tags..."
              className="input-glass"
              style={{ paddingLeft: 42 }}
            />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderRadius: 12 }}>
            <Filter size={16} />
            Filters
            <ChevronDown size={14} style={{ transform: showFilters ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>
          <button onClick={() => navigate('/post')} className="btn-primary ripple"
            style={{ padding: '12px 24px', borderRadius: 12 }}>
            <span><Plus size={16} /> Post Item</span>
          </button>
        </div>

        {/* Filter Dropdowns */}
        {showFilters && (
          <div className="animate-slide-down" style={{
            display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap',
          }}>
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}
              className="input-glass" style={{ flex: 1, minWidth: 180, cursor: 'pointer' }}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
            </select>
            <select value={selectedLocation} onChange={e => setSelectedLocation(e.target.value)}
              className="input-glass" style={{ flex: 1, minWidth: 180, cursor: 'pointer' }}>
              <option value="">All Locations</option>
              {locations.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
            {(selectedCategory || selectedLocation) && (
              <button onClick={() => { setSelectedCategory(''); setSelectedLocation(''); }}
                style={{
                  background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)',
                  borderRadius: 12, padding: '8px 16px', cursor: 'pointer',
                  color: '#fb7185', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6,
                }}>
                <X size={14} /> Clear
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="animate-slide-up" style={{
        display: 'flex', gap: 4, marginBottom: 24, overflowX: 'auto',
        borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
        paddingBottom: 0, animationDelay: '0.2s',
      }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '12px 20px', border: 'none', cursor: 'pointer',
              background: 'transparent', fontSize: '0.875rem', fontWeight: 600,
              color: activeTab === tab.id ? '#00d4ff' : (isDark ? '#64748b' : '#94a3b8'),
              borderBottom: activeTab === tab.id ? '2px solid #00d4ff' : '2px solid transparent',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}>
            {tab.label}
            {tab.id === 'matches' && allMatches.size > 0 && (
              <span style={{
                marginLeft: 8, padding: '2px 8px', borderRadius: 999,
                background: 'rgba(0,212,255,0.15)', color: '#22d3ee',
                fontSize: '0.7rem', fontWeight: 700,
              }}>
                {allMatches.size}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Matches Tab Content */}
      {activeTab === 'matches' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {allMatches.size > 0 ? [...allMatches.entries()].map(([lostId, { item: lostItem, matches }]) => (
            <div key={lostId} className="glass animate-slide-up" style={{ borderRadius: 20, overflow: 'hidden' }}>
              <div style={{
                padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: '1.5rem' }}>{getCategoryIcon(lostItem.category)}</span>
                  <div>
                    <Link to={`/item/${lostItem.id}`} style={{
                      fontWeight: 600, fontSize: '1rem', textDecoration: 'none',
                      color: isDark ? '#e2e8f0' : '#1e293b',
                    }}>{lostItem.title}</Link>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Lost • {getLocationLabel(lostItem.location)}
                    </div>
                  </div>
                </div>
                <span className="badge badge-lost">LOST</span>
              </div>
              <div style={{ padding: '16px 24px' }}>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 12, fontWeight: 600 }}>
                  {matches.length} potential match{matches.length > 1 ? 'es' : ''}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {matches.slice(0, 3).map(match => (
                    <Link key={match.item.id} to={`/item/${match.item.id}`}
                      style={{ textDecoration: 'none' }}
                    >
                      <div className="card-hover" style={{
                        padding: '14px 16px', borderRadius: 14,
                        background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}`,
                        display: 'flex', alignItems: 'center', gap: 14,
                      }}>
                        <span style={{ fontSize: '1.25rem' }}>{getCategoryIcon(match.item.category)}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem', color: isDark ? '#e2e8f0' : '#1e293b' }}>
                            {match.item.title}
                          </div>
                          <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                            {match.reasons.map((r, i) => (
                              <span key={i} style={{
                                fontSize: '0.7rem', padding: '2px 8px', borderRadius: 999,
                                background: 'rgba(0,212,255,0.08)',
                                color: '#22d3ee', fontWeight: 500,
                              }}>{r}</span>
                            ))}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{
                            fontSize: '1.1rem', fontWeight: 800, fontFamily: 'Poppins, sans-serif',
                            color: match.score >= 60 ? '#10b981' : match.score >= 30 ? '#fbbf24' : '#64748b',
                          }}>{match.score}%</div>
                          <div className="match-bar" style={{ width: 60, marginTop: 4 }}>
                            <div className="match-bar-fill" style={{ width: `${match.score}%` }} />
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )) : (
            <div className="glass" style={{
              padding: 60, borderRadius: 20, textAlign: 'center',
            }}>
              <CheckCircle size={48} style={{ color: '#64748b', margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>No matches yet</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                Post an item and our AI will find potential matches automatically.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Items Grid */
        <>
          {filteredItems.length > 0 ? (
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: 20,
            }}>
              {filteredItems.map((item, i) => (
                <div key={item.id} className="glass card-hover animate-slide-up" style={{
                  borderRadius: 18, overflow: 'hidden',
                  animationDelay: `${Math.min(i * 0.05, 0.4)}s`,
                }}>
                  {/* Card Image Placeholder */}
                  <div style={{
                    height: 160, background: `linear-gradient(135deg, ${
                      item.type === 'lost'
                        ? 'rgba(244,63,94,0.08), rgba(244,63,94,0.02)'
                        : 'rgba(16,185,129,0.08), rgba(16,185,129,0.02)'
                    })`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative',
                    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'}`,
                  }}>
                    <span style={{ fontSize: '3rem' }}>{getCategoryIcon(item.category)}</span>
                    <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}
                      style={{ position: 'absolute', top: 12, left: 12 }}>
                      {item.type.toUpperCase()}
                    </span>
                    {item.status === 'resolved' && (
                      <span className="badge badge-matched" style={{ position: 'absolute', top: 12, right: 12 }}>
                        RESOLVED
                      </span>
                    )}
                    {/* Save button */}
                    <button onClick={(e) => { e.stopPropagation(); toggleSave(item.id, user?.id); }}
                      style={{
                        position: 'absolute', bottom: 12, right: 12,
                        width: 36, height: 36, borderRadius: 10,
                        background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)',
                        border: 'none', cursor: 'pointer', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s',
                      }}>
                      <Heart size={16}
                        fill={(item.savedBy || []).includes(user?.id) ? '#f43f5e' : 'none'}
                        stroke={(item.savedBy || []).includes(user?.id) ? '#f43f5e' : 'white'}
                      />
                    </button>
                  </div>
                  {/* Card Body */}
                  <Link to={`/item/${item.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ padding: '18px 20px' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 8, lineHeight: 1.4 }}>
                        {item.title}
                      </h3>
                      <p style={{
                        fontSize: '0.825rem', color: isDark ? '#94a3b8' : '#64748b',
                        lineHeight: 1.6, marginBottom: 14,
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                      }}>
                        {item.description}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                        {(item.tags || []).slice(0, 3).map((tag, j) => (
                          <span key={j} style={{
                            fontSize: '0.7rem', padding: '3px 10px', borderRadius: 999,
                            background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                            color: isDark ? '#94a3b8' : '#64748b', fontWeight: 500,
                            display: 'flex', alignItems: 'center', gap: 4,
                          }}>
                            <Tag size={10} /> {tag}
                          </span>
                        ))}
                      </div>
                      <div style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8',
                      }}>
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
              padding: 60, borderRadius: 20, textAlign: 'center',
            }}>
              <Search size={48} style={{ color: '#64748b', margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>No items found</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 20 }}>
                {searchQuery ? 'Try adjusting your search or filters.' : 'Be the first to post an item!'}
              </p>
              <button onClick={() => navigate('/post')} className="btn-primary ripple" style={{ borderRadius: 12 }}>
                <span><Plus size={16} /> Post New Item</span>
              </button>
            </div>
          )}
        </>
      )}

      {/* Floating FAB on mobile */}
      <button
        onClick={() => navigate('/post')}
        className="md:hidden btn-primary ripple animate-pulse-glow"
        style={{
          position: 'fixed', bottom: 24, right: 24,
          width: 56, height: 56, borderRadius: 16,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 0, zIndex: 40,
          boxShadow: '0 8px 30px rgba(0,212,255,0.4)',
        }}
      >
        <span><Plus size={24} /></span>
      </button>
    </div>
  );
}
