import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { categories, locations } from '../utils/dummyData';
import { Filter, MapPin, Layers, X, Thermometer, Eye } from 'lucide-react';

const MAP_CENTER = [30.7340, 76.7800];

// Custom Leaflet DivIcon replacing SVGs
function createCustomIcon(color, label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="52" viewBox="0 0 40 52">
      <filter id="shadow"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity="0.35"/></filter>
      <path filter="url(#shadow)"
        d="M20 2 C10.6 2 3 9.6 3 19 C3 30 20 50 20 50 C20 50 37 30 37 19 C37 9.6 29.4 2 20 2 Z"
        fill="${color}" />
      <circle cx="20" cy="19" r="9" fill="white" opacity="0.9"/>
      <text x="20" y="24" text-anchor="middle" font-size="11" font-weight="800"
        font-family="Poppins,Inter,sans-serif" fill="${color}">${label}</text>
    </svg>`;
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  
  return new L.Icon({
    iconUrl: url,
    iconSize: [40, 52],
    iconAnchor: [20, 52],
    popupAnchor: [0, -52],
  });
}

const LOST_ICON = createCustomIcon('#f43f5e', '!');
const FOUND_ICON = createCustomIcon('#10b981', '✓');

// Heatmap component for Leaflet
function HeatmapLayer({ points }) {
  const map = useMap();
  const layerRef = useRef(null);

  useEffect(() => {
    if (!map || points.length === 0) return;
    
    // Convert generic {lat, lng} to leaflet [lat, lng, intensity] format
    const heatPoints = points.map(p => [p.lat, p.lng, 1]);
    
    layerRef.current = L.heatLayer(heatPoints, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      gradient: {
        0.4: 'rgba(0,212,255,0.4)',
        0.6: 'rgba(124,58,237,0.6)',
        0.8: 'rgba(168,85,247,0.8)',
        1.0: 'rgba(244,63,94,1)'
      }
    }).addTo(map);

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [map, points]);

  return null;
}

export default function MapPage() {
  const { items } = useData();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [mapStyle, setMapStyle] = useState(isDark ? 'dark' : 'light');
  const [activeMarker, setActiveMarker] = useState(null);

  // Auto-sync map style with theme changes
  useEffect(() => {
    setMapStyle(isDark ? 'dark' : 'light');
  }, [isDark]);

  const mapItems = useMemo(() => {
    let filtered = items.filter(i => i.status === 'active');
    if (selectedCategory) filtered = filtered.filter(i => i.category === selectedCategory);
    if (selectedType) filtered = filtered.filter(i => i.type === selectedType);
    return filtered.map(item => {
      const loc = locations.find(l => l.id === item.location);
      if (!loc) return null;
      // Slight jitter so pins at same location don't stack
      const jitterLat = (Math.random() - 0.5) * 0.0003;
      const jitterLng = (Math.random() - 0.5) * 0.0003;
      return { ...item, lat: loc.lat + jitterLat, lng: loc.lng + jitterLng, locationLabel: loc.label };
    }).filter(Boolean);
  }, [items, selectedCategory, selectedType]);

  const getCategoryIcon = (id) => categories.find(c => c.id === id)?.icon || '📦';
  const getCategoryLabel = (id) => categories.find(c => c.id === id)?.label || id;

  // TileLayer URLs using Carto Maps (Free, works beautifully in dark mode)
  const tileUrl = mapStyle === 'dark' 
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  return (
    <div style={{ height: 'calc(100vh - 72px)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* ===== TOP BAR ===== */}
      <div className="glass-strong" style={{
        padding: '14px 24px', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: 12, flexShrink: 0,
        borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
        zIndex: 1000, position: 'relative',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <MapPin size={20} style={{ color: '#00d4ff' }} />
          <h1 style={{ fontFamily: 'Poppins,sans-serif', fontSize: '1.1rem', fontWeight: 700 }}>
            Campus Map
          </h1>
          <span style={{
            fontSize: '0.72rem', padding: '3px 10px', borderRadius: 999,
            background: 'rgba(0,212,255,0.1)', color: '#22d3ee', fontWeight: 700,
          }}>
            {mapItems.length} items
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {/* Heatmap toggle */}
          <button
            onClick={() => setShowHeatmap(h => !h)}
            className={showHeatmap ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '8px 14px', borderRadius: 10, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Thermometer size={14} /> Heatmap
            </span>
          </button>

          {/* Map style toggle */}
          <button
            onClick={() => setMapStyle(s => s === 'dark' ? 'light' : 'dark')}
            className="btn-secondary"
            style={{ padding: '8px 14px', borderRadius: 10, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Layers size={14} /> {mapStyle === 'dark' ? 'Light' : 'Dark'}
          </button>

          {/* Filters */}
          <button
            onClick={() => setShowFilters(f => !f)}
            className="btn-secondary"
            style={{ padding: '8px 14px', borderRadius: 10, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Filter size={14} /> Filters
          </button>
        </div>
      </div>

      {/* ===== FILTER PANEL ===== */}
      {showFilters && (
        <div className="glass-strong animate-slide-down" style={{
          padding: '10px 24px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap',
          borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
          zIndex: 1000, position: 'relative',
        }}>
          {/* Type filter */}
          <select value={selectedType} onChange={e => setSelectedType(e.target.value)}
            className="input-glass" style={{ maxWidth: 160, padding: '7px 12px', fontSize: '0.82rem', cursor: 'pointer' }}>
            <option value="">All Types</option>
            <option value="lost">🔴 Lost</option>
            <option value="found">🟢 Found</option>
          </select>

          {/* Category filter */}
          <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}
            className="input-glass" style={{ maxWidth: 200, padding: '7px 12px', fontSize: '0.82rem', cursor: 'pointer' }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
          </select>

          {(selectedType || selectedCategory) && (
            <button onClick={() => { setSelectedType(''); setSelectedCategory(''); }}
              style={{
                background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)',
                borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
                color: '#fb7185', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4,
              }}>
              <X size={12} /> Clear
            </button>
          )}

          {/* Legend */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, fontSize: '0.8rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{
                width: 14, height: 14, borderRadius: 4,
                background: '#f43f5e', display: 'inline-block',
              }} /> Lost
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{
                width: 14, height: 14, borderRadius: 4,
                background: '#10b981', display: 'inline-block',
              }} /> Found
            </span>
          </div>
        </div>
      )}

      {/* ===== MAP ===== */}
      <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
        <MapContainer 
          center={MAP_CENTER} 
          zoom={17} 
          style={{ width: '100%', height: '100%', background: isDark ? '#0a0a0f' : '#f1f5f9' }}
          zoomControl={false}
          onClick={() => setActiveMarker(null)}
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
            url={tileUrl}
          />
          
          {/* Markers */}
          {mapItems.map(item => (
            <Marker
              key={item.id}
              position={[item.lat, item.lng]}
              icon={item.type === 'lost' ? LOST_ICON : FOUND_ICON}
              eventHandlers={{ click: () => setActiveMarker(item.id) }}
            >
              <Popup offset={[0, -10]} className={isDark ? 'dark-popup' : ''}>
                <div style={{
                  minWidth: 200, maxWidth: 280,
                  background: isDark ? 'rgba(26,26,46,0.98)' : 'white',
                  borderRadius: 16, overflow: 'hidden',
                  fontFamily: 'Inter, sans-serif',
                  margin: '-13px -20px -13px -20px' // Adjust popup padding
                }}>
                  {/* Top accent bar */}
                  <div style={{
                    height: 4,
                    background: item.type === 'lost'
                      ? 'linear-gradient(90deg, #f43f5e, #e11d48)'
                      : 'linear-gradient(90deg, #10b981, #059669)',
                  }} />
                  <div style={{ padding: '16px 18px' }}>
                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                      <span style={{ fontSize: '1.6rem', flexShrink: 0 }}>{getCategoryIcon(item.category)}</span>
                      <div>
                        <span style={{
                          fontSize: '0.65rem', padding: '2px 8px', borderRadius: 999, fontWeight: 700,
                          background: item.type === 'lost' ? 'rgba(244,63,94,0.15)' : 'rgba(16,185,129,0.15)',
                          color: item.type === 'lost' ? '#f43f5e' : '#10b981',
                        }}>
                          {item.type.toUpperCase()}
                        </span>
                        <div style={{
                          fontWeight: 700, fontSize: '0.95rem', marginTop: 4,
                          color: isDark ? '#e2e8f0' : '#1e293b',
                        }}>
                          {item.title}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p style={{
                      fontSize: '0.8rem', lineHeight: 1.6, marginBottom: 10,
                      color: isDark ? '#94a3b8' : '#64748b',
                    }}>
                      {item.description?.slice(0, 100)}
                      {item.description?.length > 100 ? '…' : ''}
                    </p>

                    {/* Meta */}
                    <div style={{
                      fontSize: '0.72rem', color: isDark ? '#64748b' : '#94a3b8',
                      marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 4,
                    }}>
                      <span>📍 {item.locationLabel}</span>
                      <span>📅 {new Date(item.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                      <span>🏷 {getCategoryLabel(item.category)}</span>
                    </div>

                    {/* CTA */}
                    <button
                      onClick={() => navigate(`/item/${item.id}`)}
                      style={{
                        width: '100%', padding: '9px', borderRadius: 10, border: 'none', cursor: 'pointer',
                        background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                        color: 'white', fontWeight: 600, fontSize: '0.82rem',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                        transition: 'opacity 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                      <Eye size={14} /> View Full Details
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Heatmap Layer */}
          {showHeatmap && <HeatmapLayer points={mapItems} />}
        </MapContainer>
      </div>

      <style>{`
        /* Leaflet popup customization to match your premium theme */
        .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .leaflet-popup-content {
          margin: 0 !important;
        }
        .leaflet-popup-tip {
          background: ${isDark ? '#1a1a2e' : 'white'} !important;
        }
        .leaflet-container {
          font-family: inherit;
        }
        .leaflet-control-attribution {
          background: ${isDark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.7)'} !important;
          color: ${isDark ? '#94a3b8' : '#64748b'} !important;
        }
        .leaflet-control-attribution a {
          color: #00d4ff !important;
        }
      `}</style>
    </div>
  );
}
