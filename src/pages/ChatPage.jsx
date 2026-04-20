import { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  Send, Shield, Search, MessageSquare, CheckCircle, Lock,
  Image, ArrowLeft, Phone, MoreVertical, X,
} from 'lucide-react';

function VerificationModal({ isOpen, onClose, onSubmit, code, isOwner }) {
  const [inputCode, setInputCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);
  const { isDark } = useTheme();

  const handleChange = (index, value) => {
    if (value.length > 1) return;
    const newCode = [...inputCode];
    newCode[index] = value;
    setInputCode(newCode);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !inputCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmitCode = () => {
    const fullCode = inputCode.join('');
    if (fullCode.length === 6) onSubmit(fullCode);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }} onClick={onClose}>
      <div className="glass-strong animate-scale-in" onClick={e => e.stopPropagation()}
        style={{ width: '100%', maxWidth: 420, padding: '40px 36px', borderRadius: 24, textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64, borderRadius: 18, margin: '0 auto 24px',
          background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(124,58,237,0.15))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {isOwner ? <Lock size={28} style={{ color: '#00d4ff' }} /> : <Shield size={28} style={{ color: '#00d4ff' }} />}
        </div>

        {isOwner ? (
          <>
            <h2 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>
              Verification Code
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: 24 }}>
              Share this code with the finder at the meetup. They must enter it to confirm the return.
            </p>
            <div style={{
              padding: '24px 20px', borderRadius: 16,
              background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)',
              marginBottom: 24,
            }}>
              <div style={{
                fontFamily: 'Poppins, sans-serif', fontSize: '2.5rem',
                fontWeight: 800, letterSpacing: 12, color: '#00d4ff',
              }}>
                {code}
              </div>
            </div>
            <p style={{ color: '#64748b', fontSize: '0.8rem' }}>
              🔒 Do not share this code online. Only share it in person.
            </p>
          </>
        ) : (
          <>
            <h2 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>
              Enter Verification Code
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: 28 }}>
              Enter the 6-digit code provided by the item owner.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 28 }}>
              {inputCode.map((digit, i) => (
                <input
                  key={i}
                  ref={el => inputRefs.current[i] = el}
                  type="text" inputMode="numeric" maxLength={1}
                  value={digit} onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  className="code-input"
                />
              ))}
            </div>
            <button onClick={handleSubmitCode} className="btn-primary ripple"
              disabled={inputCode.join('').length < 6}
              style={{
                width: '100%', padding: '14px', borderRadius: 14,
                opacity: inputCode.join('').length < 6 ? 0.5 : 1,
              }}>
              <span><CheckCircle size={18} /> Verify & Confirm Return</span>
            </button>
          </>
        )}

        <button onClick={onClose} style={{
          marginTop: 16, background: 'none', border: 'none', cursor: 'pointer',
          color: '#64748b', fontSize: '0.85rem',
        }}>Close</button>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const { chatId: paramChatId } = useParams();
  const { user } = useAuth();
  const { chats, sendMessage, sendVerificationCode, verifyCode, items } = useData();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const [activeChatId, setActiveChatId] = useState(paramChatId || null);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState(null);
  const [isOwnerView, setIsOwnerView] = useState(false);

  const userChats = useMemo(() =>
    chats.filter(c => c.participants.includes(user?.id))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    [chats, user]
  );

  const activeChat = useMemo(() => userChats.find(c => c.id === activeChatId), [userChats, activeChatId]);

  const allUsers = useMemo(() => {
    const stored = localStorage.getItem('tracex_users');
    return stored ? JSON.parse(stored) : [];
  }, [chats]);

  const getOtherUser = (chat) => {
    const otherId = chat.participants.find(p => p !== user?.id);
    return allUsers.find(u => u.id === otherId) || { name: 'Unknown', id: otherId };
  };

  const getChatItem = (chat) => items.find(i => i.id === chat.itemId);

  useEffect(() => {
    if (paramChatId) setActiveChatId(paramChatId);
  }, [paramChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  const handleSend = () => {
    if (!message.trim() || !activeChatId) return;
    sendMessage(activeChatId, user.id, message.trim());
    setMessage('');
  };

  const handleVerification = () => {
    if (!activeChat) return;
    const chatItem = getChatItem(activeChat);
    const isItemOwner = chatItem?.userId === user.id && chatItem?.type === 'lost';

    if (activeChat.verificationCode) {
      if (isItemOwner) {
        setVerificationCode(activeChat.verificationCode);
        setIsOwnerView(true);
      } else {
        setIsOwnerView(false);
      }
    } else {
      const code = sendVerificationCode(activeChatId);
      setVerificationCode(code);
      setIsOwnerView(true);
      addToast('Verification code generated!', 'success');
    }
    setShowVerification(true);
  };

  const handleVerifyCode = (code) => {
    const result = verifyCode(activeChatId, code);
    if (result) {
      addToast('Item verified and marked as returned! 🎉', 'success');
      setShowVerification(false);
    } else {
      addToast('Invalid verification code. Try again.', 'error');
    }
  };

  const filteredChats = searchQuery
    ? userChats.filter(c => {
        const other = getOtherUser(c);
        const item = getChatItem(c);
        return other.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
               item?.title?.toLowerCase().includes(searchQuery.toLowerCase());
      })
    : userChats;

  return (
    <div style={{
      height: 'calc(100vh - 72px)', display: 'flex',
      background: isDark ? '#0a0a0f' : '#f1f5f9',
    }}>
      {/* Left Panel - Chat List */}
      <div className="glass-strong" style={{
        width: 360, borderRight: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
        display: 'flex', flexDirection: 'column', flexShrink: 0,
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 20px 16px', borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
        }}>
          <h2 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.15rem', fontWeight: 700, marginBottom: 12 }}>
            Messages
          </h2>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="input-glass" style={{ paddingLeft: 36, padding: '10px 12px 10px 36px', fontSize: '0.85rem' }} />
          </div>
        </div>

        {/* Chat List */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filteredChats.length > 0 ? filteredChats.map(chat => {
            const otherUser = getOtherUser(chat);
            const chatItem = getChatItem(chat);
            const isActive = chat.id === activeChatId;
            return (
              <div key={chat.id} onClick={() => setActiveChatId(chat.id)}
                style={{
                  padding: '14px 20px', cursor: 'pointer',
                  background: isActive ? (isDark ? 'rgba(0,212,255,0.06)' : 'rgba(0,212,255,0.08)') : 'transparent',
                  borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'}`,
                  borderLeft: isActive ? '3px solid #00d4ff' : '3px solid transparent',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: `linear-gradient(135deg, hsl(${otherUser.name?.charCodeAt(0) * 3 || 0}, 70%, 50%), hsl(${(otherUser.name?.charCodeAt(0) * 3 || 0) + 40}, 70%, 50%))`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 700, fontSize: '0.9rem',
                  }}>
                    {otherUser.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{otherUser.name}</span>
                      <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                        {new Date(chat.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <div style={{
                      fontSize: '0.8rem', color: '#64748b',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {chat.lastMessage || 'No messages yet'}
                    </div>
                    {chatItem && (
                      <div style={{
                        fontSize: '0.7rem', color: '#22d3ee', marginTop: 4,
                        display: 'flex', alignItems: 'center', gap: 4,
                      }}>
                        📎 {chatItem.title}
                      </div>
                    )}
                  </div>
                  {chat.status === 'resolved' && (
                    <CheckCircle size={16} style={{ color: '#10b981', flexShrink: 0 }} />
                  )}
                </div>
              </div>
            );
          }) : (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
              <MessageSquare size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <p style={{ fontSize: '0.9rem' }}>No conversations yet</p>
              <p style={{ fontSize: '0.8rem', marginTop: 4 }}>Start a chat from an item detail page</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel - Messages */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {activeChat ? (
          <>
            {/* Chat Header */}
            <div className="glass-strong" style={{
              padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: `linear-gradient(135deg, hsl(${getOtherUser(activeChat).name?.charCodeAt(0) * 3 || 0}, 70%, 50%), hsl(${(getOtherUser(activeChat).name?.charCodeAt(0) * 3 || 0) + 40}, 70%, 50%))`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700, fontSize: '0.85rem',
                }}>
                  {getOtherUser(activeChat).name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{getOtherUser(activeChat).name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {activeChat.status === 'resolved' ? '✅ Item returned' : '🟢 Online'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {activeChat.status !== 'resolved' && (
                  <button onClick={handleVerification}
                    className="btn-secondary" style={{
                      padding: '8px 16px', borderRadius: 10, fontSize: '0.8rem',
                      display: 'flex', alignItems: 'center', gap: 6,
                    }}>
                    <Shield size={14} /> Verify
                  </button>
                )}
              </div>
            </div>

            {/* Messages Area */}
            <div style={{
              flex: 1, overflowY: 'auto', padding: '24px',
              display: 'flex', flexDirection: 'column', gap: 16,
            }}>
              {/* Item Reference */}
              {getChatItem(activeChat) && (
                <div onClick={() => navigate(`/item/${activeChat.itemId}`)}
                  className="card-hover" style={{
                    padding: '12px 16px', borderRadius: 14, margin: '0 auto 16px',
                    background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
                    maxWidth: 400, cursor: 'pointer', textAlign: 'center',
                  }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 4 }}>
                    Regarding:
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {getChatItem(activeChat)?.title}
                  </div>
                </div>
              )}

              {activeChat.messages.map(msg => {
                const isMine = msg.senderId === user.id;
                return (
                  <div key={msg.id} style={{
                    display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start',
                  }}>
                    <div style={{
                      maxWidth: '70%', padding: '12px 18px', borderRadius: 16,
                      borderBottomRightRadius: isMine ? 4 : 16,
                      borderBottomLeftRadius: isMine ? 16 : 4,
                      background: isMine
                        ? 'linear-gradient(135deg, #00d4ff, #7c3aed)'
                        : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'),
                      color: isMine ? 'white' : 'inherit',
                    }}>
                      <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{msg.text}</p>
                      <p style={{
                        fontSize: '0.65rem', marginTop: 6,
                        opacity: 0.6, textAlign: 'right',
                      }}>
                        {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            {activeChat.status !== 'resolved' && (
              <div style={{
                padding: '16px 24px',
                borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
                display: 'flex', gap: 12,
              }}>
                <input
                  type="text" value={message}
                  onChange={e => setMessage(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
                  placeholder="Type a message..."
                  className="input-glass" style={{ flex: 1 }}
                />
                <button onClick={handleSend}
                  className="btn-primary ripple"
                  disabled={!message.trim()}
                  style={{
                    width: 48, height: 48, borderRadius: 14, padding: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: message.trim() ? 1 : 0.5,
                  }}>
                  <span><Send size={18} /></span>
                </button>
              </div>
            )}

            {activeChat.status === 'resolved' && (
              <div style={{
                padding: '20px 24px', textAlign: 'center',
                background: 'rgba(16,185,129,0.06)',
                borderTop: '1px solid rgba(16,185,129,0.15)',
              }}>
                <CheckCircle size={20} style={{ color: '#10b981', marginRight: 8 }} />
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#10b981' }}>
                  Item has been verified and returned ✓
                </span>
              </div>
            )}
          </>
        ) : (
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column', gap: 16, color: '#64748b',
          }}>
            <MessageSquare size={56} style={{ opacity: 0.15 }} />
            <p style={{ fontSize: '1rem', fontWeight: 500 }}>Select a conversation</p>
            <p style={{ fontSize: '0.85rem', opacity: 0.6 }}>
              Choose from your existing chats or start a new one
            </p>
          </div>
        )}
      </div>

      {/* Verification Modal */}
      <VerificationModal
        isOpen={showVerification}
        onClose={() => setShowVerification(false)}
        onSubmit={handleVerifyCode}
        code={verificationCode}
        isOwner={isOwnerView}
      />
    </div>
  );
}
