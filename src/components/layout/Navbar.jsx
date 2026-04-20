import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useData } from '../../context/DataContext';
import {
  Search, Menu, X, Sun, Moon, Bell, LogOut, User, Shield,
  LayoutDashboard, Map, MessageSquare, Heart, Plus, Home,
  ChevronDown,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { notifications } = useData();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = notifications?.filter(n => n.userId === user?.id && !n.read).length || 0;
  const userNotifs = notifications?.filter(n => n.userId === user?.id).slice(0, 5) || [];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const isActive = (path) => location.pathname === path;

  const navLinks = user ? [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/map', label: 'Map', icon: Map },
    { path: '/chat', label: 'Chat', icon: MessageSquare },
    { path: '/saved', label: 'Saved', icon: Heart },
    ...(isAdmin ? [{ path: '/admin', label: 'Admin', icon: Shield }] : []),
  ] : [];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-strong shadow-lg shadow-black/20'
          : 'bg-transparent'
      }`}
      style={{ borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none' }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}>
          {/* Logo */}
          <Link to={user ? '/dashboard' : '/'} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 12,
              background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem', fontWeight: 800, color: 'white',
              boxShadow: '0 0 20px rgba(0,212,255,0.3)',
            }}>
              TX
            </div>
            <span style={{
              fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: '1.25rem',
              background: 'linear-gradient(135deg, #00d4ff, #a855f7)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              TraceX
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}
            className="hidden md:flex">
            {navLinks.map(link => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  style={{
                    textDecoration: 'none',
                    padding: '8px 16px',
                    borderRadius: 10,
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    display: 'flex', alignItems: 'center', gap: 6,
                    transition: 'all 0.2s ease',
                    color: isActive(link.path) ? '#00d4ff' : (isDark ? '#94a3b8' : '#64748b'),
                    background: isActive(link.path) ? 'rgba(0,212,255,0.08)' : 'transparent',
                  }}
                  onMouseEnter={e => {
                    if (!isActive(link.path)) {
                      e.currentTarget.style.color = isDark ? '#e2e8f0' : '#1e293b';
                      e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isActive(link.path)) {
                      e.currentTarget.style.color = isDark ? '#94a3b8' : '#64748b';
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <Icon size={16} />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Post button */}
            {user && (
              <button
                onClick={() => navigate('/post')}
                className="btn-primary ripple hidden sm:flex"
                style={{ padding: '8px 18px', fontSize: '0.825rem', borderRadius: 10 }}
              >
                <span><Plus size={16} /> Post</span>
              </button>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              style={{
                width: 40, height: 40, borderRadius: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                border: 'none', cursor: 'pointer',
                color: isDark ? '#94a3b8' : '#64748b',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
                e.currentTarget.style.color = isDark ? '#e2e8f0' : '#1e293b';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
                e.currentTarget.style.color = isDark ? '#94a3b8' : '#64748b';
              }}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications */}
            {user && (
              <div ref={notifRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  style={{
                    width: 40, height: 40, borderRadius: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    border: 'none', cursor: 'pointer',
                    color: isDark ? '#94a3b8' : '#64748b',
                    transition: 'all 0.2s ease',
                    position: 'relative',
                  }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute', top: 4, right: 4,
                      width: 18, height: 18, borderRadius: 999,
                      background: 'linear-gradient(135deg, #f43f5e, #e11d48)',
                      color: 'white', fontSize: '0.65rem', fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="glass-strong animate-scale-in" style={{
                    position: 'absolute', top: 50, right: 0,
                    width: 340, borderRadius: 16, overflow: 'hidden',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                  }}>
                    <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontWeight: 600, fontSize: '0.925rem' }}>
                      Notifications
                    </div>
                    <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                      {userNotifs.length > 0 ? userNotifs.map(notif => (
                        <div key={notif.id} style={{
                          padding: '12px 20px',
                          borderBottom: '1px solid rgba(255,255,255,0.04)',
                          background: !notif.read ? 'rgba(0,212,255,0.04)' : 'transparent',
                          cursor: 'pointer',
                          transition: 'background 0.2s',
                        }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                          onMouseLeave={e => e.currentTarget.style.background = !notif.read ? 'rgba(0,212,255,0.04)' : 'transparent'}
                        >
                          <div style={{ fontSize: '0.85rem', fontWeight: !notif.read ? 600 : 400 }}>
                            {notif.message}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                            {new Date(notif.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      )) : (
                        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                          No notifications yet
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile / Auth */}
            {user ? (
              <div ref={profileRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '6px 12px', borderRadius: 12,
                    background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    cursor: 'pointer', color: isDark ? '#e2e8f0' : '#1e293b',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{
                    width: 30, height: 30, borderRadius: 8,
                    background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.75rem', fontWeight: 700, color: 'white',
                  }}>
                    {user.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <span className="hidden sm:inline" style={{ fontSize: '0.85rem', fontWeight: 500 }}>
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} style={{
                    transition: 'transform 0.2s',
                    transform: profileOpen ? 'rotate(180deg)' : 'rotate(0)',
                  }} />
                </button>
                {profileOpen && (
                  <div className="glass-strong animate-scale-in" style={{
                    position: 'absolute', top: 50, right: 0,
                    width: 220, borderRadius: 14, overflow: 'hidden',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                  }}>
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{user.email}</div>
                    </div>
                    {[
                      { icon: User, label: 'Profile', path: '/profile' },
                      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
                      ...(isAdmin ? [{ icon: Shield, label: 'Admin Panel', path: '/admin' }] : []),
                    ].map(item => (
                      <button key={item.path} onClick={() => { navigate(item.path); setProfileOpen(false); }}
                        style={{
                          width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                          padding: '10px 16px', border: 'none', cursor: 'pointer',
                          background: 'transparent',
                          color: isDark ? '#94a3b8' : '#64748b',
                          fontSize: '0.85rem', textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
                          e.currentTarget.style.color = isDark ? '#e2e8f0' : '#1e293b';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.color = isDark ? '#94a3b8' : '#64748b';
                        }}
                      >
                        <item.icon size={16} />
                        {item.label}
                      </button>
                    ))}
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                      <button onClick={() => { logout(); navigate('/'); setProfileOpen(false); }}
                        style={{
                          width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                          padding: '10px 16px', border: 'none', cursor: 'pointer',
                          background: 'transparent', color: '#f43f5e',
                          fontSize: '0.85rem', textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(244,63,94,0.08)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/login" className="btn-secondary"
                  style={{ padding: '8px 20px', fontSize: '0.85rem', textDecoration: 'none' }}>
                  Log In
                </Link>
                <Link to="/signup" className="btn-primary ripple hidden sm:inline-flex"
                  style={{ padding: '8px 20px', fontSize: '0.85rem', textDecoration: 'none' }}>
                  <span>Sign Up</span>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                width: 40, height: 40, borderRadius: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(255,255,255,0.05)', border: 'none',
                cursor: 'pointer', color: isDark ? '#e2e8f0' : '#1e293b',
              }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="glass-strong md:hidden animate-slide-down"
          style={{ padding: '16px 24px 24px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navLinks.map(link => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path} to={link.path}
                  style={{
                    textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10,
                    padding: '12px 16px', borderRadius: 12,
                    color: isActive(link.path) ? '#00d4ff' : (isDark ? '#94a3b8' : '#64748b'),
                    background: isActive(link.path) ? 'rgba(0,212,255,0.08)' : 'transparent',
                    fontSize: '0.925rem', fontWeight: 500,
                  }}
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              );
            })}
            {user && (
              <button onClick={() => navigate('/post')}
                className="btn-primary ripple" style={{ marginTop: 8, width: '100%', textAlign: 'center' }}>
                <span><Plus size={16} /> Post New Item</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
