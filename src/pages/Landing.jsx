import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { testimonials } from '../utils/dummyData';
import {
  Search, MapPin, Shield, Zap, Brain, MessageSquare, Star,
  ArrowRight, CheckCircle, Users, Package, TrendingUp,
  Github, Twitter, Mail, Heart,
} from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI Smart Matching', desc: 'Our algorithm matches lost items with found ones using category, location, time, and visual similarity.' },
  { icon: MapPin, title: 'Live Map View', desc: 'See all lost and found items pinned on an interactive campus map with real-time filters.' },
  { icon: Shield, title: 'Secure Verification', desc: 'Anti-scam verification codes ensure safe handoffs between finders and owners.' },
  { icon: MessageSquare, title: 'Instant Chat', desc: 'Connect with finders/owners through our built-in messaging system.' },
  { icon: Zap, title: 'Instant Alerts', desc: 'Get notified the moment a potential match is found for your lost item.' },
  { icon: Search, title: 'Smart Search', desc: 'Filter by category, location, date, and tags to find your item fast.' },
];

const stats = [
  { value: '2,847', label: 'Items Recovered', icon: Package },
  { value: '12,500+', label: 'Active Users', icon: Users },
  { value: '94%', label: 'Match Rate', icon: TrendingUp },
  { value: '< 2hrs', label: 'Avg Recovery Time', icon: Zap },
];

export default function Landing() {
  const { isDark } = useTheme();

  return (
    <div style={{ overflow: 'hidden' }}>
      {/* ===== HERO SECTION ===== */}
      <section className="animated-gradient" style={{
        minHeight: 'calc(100vh - 72px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', padding: '80px 24px',
      }}>
        {/* Decorative orbs */}
        <div className="orb orb-cyan" style={{ width: 500, height: 500, top: -100, right: -150 }} />
        <div className="orb orb-purple" style={{ width: 400, height: 400, bottom: -80, left: -100 }} />
        <div className="orb orb-cyan" style={{ width: 200, height: 200, top: '50%', left: '50%', opacity: 0.08 }} />

        <div style={{ maxWidth: 900, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <div className="animate-slide-down" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '8px 20px', borderRadius: 999,
            background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)',
            fontSize: '0.8rem', fontWeight: 600, color: '#00d4ff',
            marginBottom: 32,
          }}>
            <Zap size={14} />
            AI-Powered Campus Lost &amp; Found
          </div>

          {/* Title */}
          <h1 className="animate-slide-up" style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            fontWeight: 800, lineHeight: 1.1, marginBottom: 24,
            color: isDark ? '#ffffff' : '#0f172a',
          }}>
            Never Lose What{' '}
            <span className="gradient-text">Matters</span>
            <br />on Campus
          </h1>

          {/* Subtitle */}
          <p className="animate-slide-up" style={{
            fontSize: 'clamp(1rem, 2vw, 1.25rem)',
            color: isDark ? '#94a3b8' : '#64748b',
            maxWidth: 600, margin: '0 auto 40px',
            lineHeight: 1.7, animationDelay: '0.1s',
          }}>
            TraceX uses intelligent matching to connect lost items with their owners.
            Post, search, and recover — all in one place.
          </p>

          {/* CTA Buttons */}
          <div className="animate-slide-up" style={{
            display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap',
            animationDelay: '0.2s',
          }}>
            <Link to="/signup" className="btn-primary ripple" style={{
              padding: '16px 36px', fontSize: '1rem', borderRadius: 14, textDecoration: 'none',
            }}>
              <span><Search size={18} /> Report Lost Item</span>
            </Link>
            <Link to="/signup" className="btn-secondary" style={{
              padding: '16px 36px', fontSize: '1rem', borderRadius: 14, textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <CheckCircle size={18} /> Report Found Item
            </Link>
          </div>

          {/* Trust badges */}
          <div className="animate-fade-in" style={{
            marginTop: 48, display: 'flex', gap: 24, justifyContent: 'center',
            flexWrap: 'wrap', animationDelay: '0.4s',
          }}>
            {['🔒 End-to-end Secure', '⚡ Real-time Matching', '🗺️ Campus-wide Coverage'].map((badge, i) => (
              <span key={i} style={{
                fontSize: '0.8rem', color: isDark ? '#64748b' : '#94a3b8',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section style={{
        padding: '80px 24px',
        background: isDark ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.02)',
        borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
        borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 32,
          }}>
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="animate-slide-up" style={{
                  textAlign: 'center', animationDelay: `${i * 0.1}s`,
                }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
                    background: 'linear-gradient(135deg, rgba(0,212,255,0.1), rgba(124,58,237,0.1))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={24} style={{ color: '#00d4ff' }} />
                  </div>
                  <div style={{
                    fontFamily: 'Poppins, sans-serif', fontSize: '2rem',
                    fontWeight: 800, marginBottom: 4,
                  }}>
                    <span className="gradient-text">{stat.value}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: isDark ? '#64748b' : '#94a3b8' }}>
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{
              fontFamily: 'Poppins, sans-serif', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
              fontWeight: 700, marginBottom: 16,
            }}>
              Powerful Features, <span className="gradient-text">Zero Hassle</span>
            </h2>
            <p style={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '1.05rem', maxWidth: 550, margin: '0 auto' }}>
              Everything you need to recover lost items, powered by intelligent technology.
            </p>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 24,
          }}>
            {features.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div key={i} className="glass card-hover animate-slide-up" style={{
                  padding: 32, borderRadius: 20, animationDelay: `${i * 0.08}s`,
                  cursor: 'default',
                }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 14,
                    background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(124,58,237,0.15))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 20,
                  }}>
                    <Icon size={24} style={{ color: '#00d4ff' }} />
                  </div>
                  <h3 style={{
                    fontSize: '1.15rem', fontWeight: 700, marginBottom: 10,
                    fontFamily: 'Poppins, sans-serif',
                  }}>{feat.title}</h3>
                  <p style={{
                    fontSize: '0.9rem', color: isDark ? '#94a3b8' : '#64748b',
                    lineHeight: 1.7,
                  }}>{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section style={{
        padding: '100px 24px',
        background: isDark ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.02)',
        borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{
              fontFamily: 'Poppins, sans-serif', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
              fontWeight: 700, marginBottom: 16,
            }}>
              How <span className="gradient-text">TraceX</span> Works
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              { step: '01', title: 'Post Your Item', desc: 'Report a lost or found item with details, location, and photos.', color: '#00d4ff' },
              { step: '02', title: 'AI Finds Matches', desc: 'Our engine scans all listings and ranks potential matches by similarity score.', color: '#7c3aed' },
              { step: '03', title: 'Connect & Chat', desc: 'Message the finder/owner directly through our secure in-app chat.', color: '#a855f7' },
              { step: '04', title: 'Verify & Recover', desc: 'Use our verification code system for safe, scam-free handoffs.', color: '#10b981' },
            ].map((item, i) => (
              <div key={i} className="animate-slide-up" style={{
                display: 'flex', gap: 24, padding: '32px 0',
                borderBottom: i < 3 ? `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}` : 'none',
                animationDelay: `${i * 0.1}s`, alignItems: 'center',
              }}>
                <div style={{
                  width: 60, height: 60, borderRadius: 16, flexShrink: 0,
                  background: `${item.color}15`,
                  border: `1px solid ${item.color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Poppins, sans-serif', fontSize: '1.1rem',
                  fontWeight: 800, color: item.color,
                }}>
                  {item.step}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 6, fontFamily: 'Poppins, sans-serif' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: isDark ? '#94a3b8' : '#64748b', lineHeight: 1.6 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{
              fontFamily: 'Poppins, sans-serif', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
              fontWeight: 700, marginBottom: 16,
            }}>
              Loved by <span className="gradient-text">Students</span>
            </h2>
            <p style={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '1.05rem' }}>
              Real stories from real campus users.
            </p>
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 24,
          }}>
            {testimonials.map((t, i) => (
              <div key={i} className="glass card-hover animate-slide-up" style={{
                padding: 28, borderRadius: 20, animationDelay: `${i * 0.1}s`,
              }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} size={16} fill="#fbbf24" stroke="#fbbf24" />
                  ))}
                </div>
                <p style={{
                  fontSize: '0.9rem', color: isDark ? '#cbd5e1' : '#475569',
                  lineHeight: 1.7, marginBottom: 20,
                  fontStyle: 'italic',
                }}>
                  "{t.text}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: `linear-gradient(135deg, hsl(${i * 60 + 180}, 70%, 50%), hsl(${i * 60 + 220}, 70%, 50%))`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.85rem', fontWeight: 700, color: 'white',
                  }}>
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{t.name}</div>
                    <div style={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section style={{
        padding: '100px 24px',
        position: 'relative', overflow: 'hidden',
      }}>
        <div className="orb orb-cyan" style={{ width: 400, height: 400, top: -100, right: -100 }} />
        <div className="orb orb-purple" style={{ width: 300, height: 300, bottom: -80, left: -80 }} />
        <div className="glass" style={{
          maxWidth: 800, margin: '0 auto', padding: '64px 48px',
          borderRadius: 28, textAlign: 'center', position: 'relative',
        }}>
          <h2 style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: 'clamp(1.5rem, 3vw, 2.25rem)',
            fontWeight: 700, marginBottom: 16,
          }}>
            Ready to <span className="gradient-text">Find What's Yours</span>?
          </h2>
          <p style={{
            color: isDark ? '#94a3b8' : '#64748b', fontSize: '1.05rem',
            marginBottom: 36, maxWidth: 500, margin: '0 auto 36px',
          }}>
            Join thousands of students already using TraceX to recover lost items on campus.
          </p>
          <Link to="/signup" className="btn-primary ripple" style={{
            padding: '16px 40px', fontSize: '1.05rem', borderRadius: 14,
            textDecoration: 'none', display: 'inline-flex',
          }}>
            <span>Get Started Free <ArrowRight size={18} /></span>
          </Link>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer style={{
        padding: '48px 24px 32px',
        borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
        background: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.02)',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 40, marginBottom: 40,
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 10,
                  background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.85rem', fontWeight: 800, color: 'white',
                }}>TX</div>
                <span style={{
                  fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: '1.1rem',
                }} className="gradient-text">TraceX</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: isDark ? '#64748b' : '#94a3b8', lineHeight: 1.7 }}>
                AI-powered campus lost &amp; found platform. Smart matching, secure verification, instant recovery.
              </p>
            </div>
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? '#94a3b8' : '#64748b' }}>Platform</h4>
              {['Dashboard', 'Map View', 'AI Matching', 'Chat'].map(link => (
                <div key={link} style={{ marginBottom: 8 }}>
                  <a href="#" style={{ fontSize: '0.875rem', color: isDark ? '#64748b' : '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.target.style.color = '#00d4ff'}
                    onMouseLeave={e => e.target.style.color = isDark ? '#64748b' : '#94a3b8'}
                  >{link}</a>
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? '#94a3b8' : '#64748b' }}>Company</h4>
              {['About Us', 'Privacy Policy', 'Terms of Service', 'Contact'].map(link => (
                <div key={link} style={{ marginBottom: 8 }}>
                  <a href="#" style={{ fontSize: '0.875rem', color: isDark ? '#64748b' : '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.target.style.color = '#00d4ff'}
                    onMouseLeave={e => e.target.style.color = isDark ? '#64748b' : '#94a3b8'}
                  >{link}</a>
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em', color: isDark ? '#94a3b8' : '#64748b' }}>Connect</h4>
              <div style={{ display: 'flex', gap: 12 }}>
                {[Github, Twitter, Mail].map((Icon, i) => (
                  <a key={i} href="#" style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: isDark ? '#64748b' : '#94a3b8',
                    transition: 'all 0.2s', textDecoration: 'none',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#00d4ff'; e.currentTarget.style.background = 'rgba(0,212,255,0.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = isDark ? '#64748b' : '#94a3b8'; e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; }}
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div style={{
            paddingTop: 24,
            borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}`,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
          }}>
            <p style={{ fontSize: '0.8rem', color: isDark ? '#475569' : '#94a3b8' }}>
              © 2026 TraceX. All rights reserved.
            </p>
            <p style={{ fontSize: '0.8rem', color: isDark ? '#475569' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
              Made with <Heart size={12} fill="#f43f5e" stroke="#f43f5e" /> for campus communities
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
