import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { categories, locations } from '../utils/dummyData';
import {
  Upload, X, Image, MapPin, Calendar, Clock, Tag,
  ArrowRight, ArrowLeft, Eye, CheckCircle, AlertCircle,
} from 'lucide-react';

export default function PostItem() {
  const { user } = useAuth();
  const { addItem, getMatches, items } = useData();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    type: 'lost',
    title: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    location: '',
    tags: '',
    image: null,
    imagePreview: null,
  });
  const [matches, setMatches] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleImage = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        update('image', e.target.result);
        update('imagePreview', e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleImage(file);
  };

  const handleSubmit = () => {
    const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    const newItem = addItem({
      type: form.type,
      title: form.title,
      category: form.category,
      description: form.description,
      date: form.date,
      time: form.time,
      location: form.location,
      tags,
      image: form.image,
      userId: user.id,
    });
    const foundMatches = getMatches(newItem.id);
    setMatches(foundMatches);
    setSubmitted(true);
    addToast(`${form.type === 'lost' ? 'Lost' : 'Found'} item posted successfully!`, 'success');
  };

  const getCategoryLabel = (id) => categories.find(c => c.id === id)?.label || id;
  const getCategoryIcon = (id) => categories.find(c => c.id === id)?.icon || '📦';
  const getLocationLabel = (id) => locations.find(l => l.id === id)?.label || id;

  if (submitted) {
    return (
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 24px 60px' }}>
        <div className="glass animate-scale-in" style={{ padding: 48, borderRadius: 24, textAlign: 'center' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20, margin: '0 auto 24px',
            background: 'rgba(16,185,129,0.15)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <CheckCircle size={36} style={{ color: '#10b981' }} />
          </div>
          <h2 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>
            Item Posted Successfully!
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.925rem', marginBottom: 32 }}>
            Your {form.type} item has been listed. We'll notify you when matches are found.
          </p>

          {matches.length > 0 && (
            <div style={{ marginBottom: 32, textAlign: 'left' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16, color: '#00d4ff' }}>
                🎯 {matches.length} Potential Match{matches.length > 1 ? 'es' : ''} Found!
              </h3>
              {matches.slice(0, 3).map(match => (
                <div key={match.item.id} className="card-hover" style={{
                  padding: 16, borderRadius: 14, marginBottom: 10,
                  background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                  border: '1px solid rgba(255,255,255,0.04)',
                  cursor: 'pointer',
                }} onClick={() => navigate(`/item/${match.item.id}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: '1.5rem' }}>{getCategoryIcon(match.item.category)}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{match.item.title}</div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                          {match.reasons.map((r, i) => (
                            <span key={i} style={{
                              fontSize: '0.65rem', padding: '2px 8px', borderRadius: 999,
                              background: 'rgba(0,212,255,0.08)', color: '#22d3ee',
                            }}>{r}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div style={{
                      fontSize: '1.25rem', fontWeight: 800, fontFamily: 'Poppins, sans-serif',
                      color: match.score >= 60 ? '#10b981' : '#fbbf24',
                    }}>{match.score}%</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button onClick={() => navigate('/dashboard')} className="btn-secondary" style={{ borderRadius: 12 }}>
              Go to Dashboard
            </button>
            <button onClick={() => { setSubmitted(false); setStep(1); setForm({
              type: 'lost', title: '', category: '', description: '', date: new Date().toISOString().split('T')[0],
              time: new Date().toTimeString().slice(0, 5), location: '', tags: '', image: null, imagePreview: null,
            }); }} className="btn-primary ripple" style={{ borderRadius: 12 }}>
              <span>Post Another</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px 60px' }}>
      <div className="animate-slide-up" style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>
          Post {form.type === 'lost' ? 'a Lost' : 'a Found'} Item
        </h1>
        {/* Step indicator */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 16 }}>
          {[1, 2, 3].map(s => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 10, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 700,
                background: step >= s ? 'linear-gradient(135deg, #00d4ff, #7c3aed)' : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'),
                color: step >= s ? 'white' : '#64748b',
                transition: 'all 0.3s',
              }}>{s}</div>
              {s < 3 && <div style={{
                width: 40, height: 2, borderRadius: 999,
                background: step > s ? 'linear-gradient(90deg, #00d4ff, #7c3aed)' : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'),
                transition: 'all 0.3s',
              }} />}
            </div>
          ))}
          <span style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: 12 }}>
            {step === 1 ? 'Basic Info' : step === 2 ? 'Details & Photo' : 'Preview'}
          </span>
        </div>
      </div>

      <div className="glass animate-slide-up" style={{ padding: 36, borderRadius: 24, animationDelay: '0.1s' }}>
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div>
            {/* Type Toggle */}
            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 10, color: isDark ? '#94a3b8' : '#64748b' }}>
                Item Type
              </label>
              <div style={{ display: 'flex', gap: 12 }}>
                {['lost', 'found'].map(type => (
                  <button key={type} onClick={() => update('type', type)}
                    style={{
                      flex: 1, padding: '16px', borderRadius: 14, border: 'none', cursor: 'pointer',
                      background: form.type === type
                        ? (type === 'lost' ? 'rgba(244,63,94,0.12)' : 'rgba(16,185,129,0.12)')
                        : (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'),
                      borderWidth: 2, borderStyle: 'solid',
                      borderColor: form.type === type
                        ? (type === 'lost' ? 'rgba(244,63,94,0.4)' : 'rgba(16,185,129,0.4)')
                        : 'transparent',
                      color: form.type === type
                        ? (type === 'lost' ? '#fb7185' : '#34d399')
                        : (isDark ? '#94a3b8' : '#64748b'),
                      fontWeight: 600, fontSize: '0.95rem', transition: 'all 0.2s',
                    }}>
                    {type === 'lost' ? '🔴 I Lost Something' : '🟢 I Found Something'}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>
                Item Name *
              </label>
              <input type="text" value={form.title} onChange={e => update('title', e.target.value)}
                placeholder="e.g., iPhone 15 Pro, Blue Backpack, Student ID..."
                className="input-glass" required />
            </div>

            {/* Category */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>
                Category *
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
                {categories.map(cat => (
                  <button key={cat.id} onClick={() => update('category', cat.id)}
                    style={{
                      padding: '12px 10px', borderRadius: 12, border: 'none', cursor: 'pointer',
                      background: form.category === cat.id
                        ? 'rgba(0,212,255,0.1)' : (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'),
                      borderWidth: 1, borderStyle: 'solid',
                      borderColor: form.category === cat.id ? 'rgba(0,212,255,0.3)' : 'transparent',
                      color: form.category === cat.id ? '#22d3ee' : (isDark ? '#94a3b8' : '#64748b'),
                      fontSize: '0.8rem', fontWeight: 500, transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: 6,
                    }}>
                    <span>{cat.icon}</span> {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>
                <MapPin size={14} style={{ display: 'inline', marginRight: 4 }} /> Location *
              </label>
              <select value={form.location} onChange={e => update('location', e.target.value)}
                className="input-glass" style={{ cursor: 'pointer' }} required>
                <option value="">Select location where item was {form.type}</option>
                {locations.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </div>

            <button onClick={() => { if (form.title && form.category && form.location) setStep(2); }}
              className="btn-primary ripple"
              disabled={!form.title || !form.category || !form.location}
              style={{ padding: '14px 28px', borderRadius: 14, opacity: (!form.title || !form.category || !form.location) ? 0.5 : 1 }}>
              <span>Continue <ArrowRight size={18} /></span>
            </button>
          </div>
        )}

        {/* Step 2: Details & Photo */}
        {step === 2 && (
          <div>
            {/* Date & Time */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>
                  <Calendar size={14} style={{ display: 'inline', marginRight: 4 }} /> Date
                </label>
                <input type="date" value={form.date} onChange={e => update('date', e.target.value)}
                  className="input-glass" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>
                  <Clock size={14} style={{ display: 'inline', marginRight: 4 }} /> Time
                </label>
                <input type="time" value={form.time} onChange={e => update('time', e.target.value)}
                  className="input-glass" />
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>
                Description
              </label>
              <textarea value={form.description} onChange={e => update('description', e.target.value)}
                placeholder="Describe the item in detail — color, brand, unique marks, condition..."
                className="input-glass" rows={4}
                style={{ resize: 'vertical', minHeight: 100, fontFamily: 'inherit' }} />
            </div>

            {/* Tags */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>
                <Tag size={14} style={{ display: 'inline', marginRight: 4 }} /> Tags (comma separated)
              </label>
              <input type="text" value={form.tags} onChange={e => update('tags', e.target.value)}
                placeholder="e.g., black, Apple, cracked screen, stickers"
                className="input-glass" />
            </div>

            {/* Image Upload */}
            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: isDark ? '#94a3b8' : '#64748b' }}>
                <Image size={14} style={{ display: 'inline', marginRight: 4 }} /> Photo (optional)
              </label>
              <div
                className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                style={{
                  padding: form.imagePreview ? 16 : 40,
                  textAlign: 'center',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
                }}
              >
                {form.imagePreview ? (
                  <div style={{ position: 'relative', width: '100%' }}>
                    <img src={form.imagePreview} alt="Preview"
                      style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 12 }} />
                    <button onClick={(e) => { e.stopPropagation(); update('image', null); update('imagePreview', null); }}
                      style={{
                        position: 'absolute', top: 8, right: 8,
                        width: 32, height: 32, borderRadius: 8,
                        background: 'rgba(0,0,0,0.6)', border: 'none', cursor: 'pointer',
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload size={32} style={{ color: '#64748b' }} />
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                      <span style={{ color: '#00d4ff', fontWeight: 600 }}>Click to upload</span> or drag and drop
                    </p>
                    <p style={{ color: '#475569', fontSize: '0.75rem' }}>PNG, JPG, WEBP up to 5MB</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*"
                style={{ display: 'none' }}
                onChange={e => handleImage(e.target.files[0])} />
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setStep(1)} className="btn-secondary" style={{ borderRadius: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ArrowLeft size={16} /> Back
              </button>
              <button onClick={() => setStep(3)} className="btn-primary ripple" style={{ borderRadius: 14, flex: 1 }}>
                <span>Preview <Eye size={16} /></span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === 3 && (
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, color: '#00d4ff' }}>
              Preview Your Post
            </h3>
            <div style={{
              padding: 24, borderRadius: 18,
              background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
              marginBottom: 28,
            }}>
              {form.imagePreview && (
                <img src={form.imagePreview} alt="Preview"
                  style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 14, marginBottom: 20 }} />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <span style={{ fontSize: '2rem' }}>{getCategoryIcon(form.category)}</span>
                <div>
                  <span className={`badge ${form.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                    {form.type.toUpperCase()}
                  </span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: 4 }}>{form.title}</h3>
                </div>
              </div>
              <p style={{ fontSize: '0.9rem', color: isDark ? '#94a3b8' : '#64748b', lineHeight: 1.7, marginBottom: 16 }}>
                {form.description || 'No description provided'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {form.tags.split(',').filter(Boolean).map((tag, i) => (
                  <span key={i} style={{
                    fontSize: '0.75rem', padding: '4px 12px', borderRadius: 999,
                    background: 'rgba(0,212,255,0.08)', color: '#22d3ee',
                  }}>{tag.trim()}</span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 20, fontSize: '0.85rem', color: '#64748b', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  📁 {getCategoryLabel(form.category)}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  📍 {getLocationLabel(form.location)}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  📅 {form.date} at {form.time}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setStep(2)} className="btn-secondary" style={{ borderRadius: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ArrowLeft size={16} /> Edit
              </button>
              <button onClick={handleSubmit} className="btn-primary ripple" style={{ borderRadius: 14, flex: 1 }}>
                <span>Submit Post <CheckCircle size={16} /></span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
