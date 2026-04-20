import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';

const ToastContext = createContext(null);

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const colors = {
  success: { bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)', text: '#34d399' },
  error: { bg: 'rgba(244,63,94,0.15)', border: 'rgba(244,63,94,0.3)', text: '#fb7185' },
  info: { bg: 'rgba(0,212,255,0.15)', border: 'rgba(0,212,255,0.3)', text: '#22d3ee' },
  warning: { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.3)', text: '#fbbf24' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast container */}
      <div style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
        display: 'flex', flexDirection: 'column', gap: 10, pointerEvents: 'none',
      }}>
        {toasts.map((toast, i) => {
          const Icon = icons[toast.type] || Info;
          const c = colors[toast.type] || colors.info;
          return (
            <div key={toast.id} style={{
              pointerEvents: 'auto',
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '14px 20px',
              background: c.bg,
              border: `1px solid ${c.border}`,
              borderRadius: 14,
              backdropFilter: 'blur(20px)',
              animation: 'slideInRight 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
              minWidth: 300, maxWidth: 420,
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
            }}>
              <Icon size={20} style={{ color: c.text, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500, color: '#e2e8f0' }}>
                {toast.message}
              </span>
              <button onClick={() => removeToast(toast.id)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.4)', padding: 4, flexShrink: 0,
                }}>
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
