import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { sampleItems, sampleChats, sampleNotifications } from '../utils/dummyData';
import { findMatches, generateVerificationCode } from '../utils/matching';

const DataContext = createContext(null);
const ITEMS_KEY = 'tracex_items';
const CHATS_KEY = 'tracex_chats';
const NOTIFS_KEY = 'tracex_notifications';

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [chats, setChats] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const storedItems = localStorage.getItem(ITEMS_KEY);
    const storedChats = localStorage.getItem(CHATS_KEY);
    const storedNotifs = localStorage.getItem(NOTIFS_KEY);
    setItems(storedItems ? JSON.parse(storedItems) : sampleItems);
    setChats(storedChats ? JSON.parse(storedChats) : sampleChats);
    setNotifications(storedNotifs ? JSON.parse(storedNotifs) : sampleNotifications);
    if (!storedItems) localStorage.setItem(ITEMS_KEY, JSON.stringify(sampleItems));
    if (!storedChats) localStorage.setItem(CHATS_KEY, JSON.stringify(sampleChats));
    if (!storedNotifs) localStorage.setItem(NOTIFS_KEY, JSON.stringify(sampleNotifications));
  }, []);

  const saveItems = useCallback((newItems) => {
    setItems(newItems);
    localStorage.setItem(ITEMS_KEY, JSON.stringify(newItems));
  }, []);

  const saveChats = useCallback((newChats) => {
    setChats(newChats);
    localStorage.setItem(CHATS_KEY, JSON.stringify(newChats));
  }, []);

  const saveNotifications = useCallback((newNotifs) => {
    setNotifications(newNotifs);
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(newNotifs));
  }, []);

  const addItem = useCallback((item) => {
    const newItem = {
      ...item,
      id: `item-${Date.now()}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      savedBy: [],
    };
    const updated = [newItem, ...items];
    saveItems(updated);
    return newItem;
  }, [items, saveItems]);

  const updateItem = useCallback((itemId, updates) => {
    const updated = items.map(i => i.id === itemId ? { ...i, ...updates } : i);
    saveItems(updated);
  }, [items, saveItems]);

  const deleteItem = useCallback((itemId) => {
    saveItems(items.filter(i => i.id !== itemId));
  }, [items, saveItems]);

  const toggleSave = useCallback((itemId, userId) => {
    const updated = items.map(item => {
      if (item.id === itemId) {
        const savedBy = item.savedBy || [];
        const isSaved = savedBy.includes(userId);
        return {
          ...item,
          savedBy: isSaved
            ? savedBy.filter(id => id !== userId)
            : [...savedBy, userId],
        };
      }
      return item;
    });
    saveItems(updated);
  }, [items, saveItems]);

  const getMatches = useCallback((itemId) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return [];
    return findMatches(item, items);
  }, [items]);

  const getAllMatches = useCallback(() => {
    const lost = items.filter(i => i.type === 'lost' && i.status === 'active');
    const matchMap = new Map();
    lost.forEach(lostItem => {
      const matches = findMatches(lostItem, items, 25);
      if (matches.length > 0) {
        matchMap.set(lostItem.id, { item: lostItem, matches });
      }
    });
    return matchMap;
  }, [items]);

  const sendMessage = useCallback((chatId, senderId, text) => {
    const updated = chats.map(chat => {
      if (chat.id === chatId) {
        const newMsg = {
          id: `m-${Date.now()}`,
          senderId,
          text,
          timestamp: new Date().toISOString(),
        };
        return {
          ...chat,
          messages: [...chat.messages, newMsg],
          lastMessage: text.length > 50 ? text.slice(0, 50) + '...' : text,
          updatedAt: new Date().toISOString(),
        };
      }
      return chat;
    });
    saveChats(updated);
  }, [chats, saveChats]);

  const createChat = useCallback((userId1, userId2, itemId) => {
    const existing = chats.find(c =>
      c.participants.includes(userId1) &&
      c.participants.includes(userId2) &&
      c.itemId === itemId
    );
    if (existing) return existing.id;
    const newChat = {
      id: `chat-${Date.now()}`,
      participants: [userId1, userId2],
      itemId,
      messages: [],
      lastMessage: '',
      updatedAt: new Date().toISOString(),
      verificationCode: null,
      status: 'active',
    };
    saveChats([newChat, ...chats]);
    return newChat.id;
  }, [chats, saveChats]);

  const sendVerificationCode = useCallback((chatId) => {
    const code = generateVerificationCode();
    const updated = chats.map(chat =>
      chat.id === chatId
        ? { ...chat, verificationCode: code, status: 'verification-sent' }
        : chat
    );
    saveChats(updated);
    return code;
  }, [chats, saveChats]);

  const verifyCode = useCallback((chatId, code) => {
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return false;
    if (chat.verificationCode === code) {
      const updatedChats = chats.map(c =>
        c.id === chatId ? { ...c, status: 'resolved' } : c
      );
      saveChats(updatedChats);
      if (chat.itemId) {
        updateItem(chat.itemId, { status: 'resolved' });
      }
      return true;
    }
    return false;
  }, [chats, saveChats, updateItem]);

  const addNotification = useCallback((userId, type, message, extra = {}) => {
    const notif = {
      id: `n-${Date.now()}`,
      userId,
      type,
      message,
      read: false,
      createdAt: new Date().toISOString(),
      ...extra,
    };
    const updated = [notif, ...notifications];
    saveNotifications(updated);
  }, [notifications, saveNotifications]);

  const markNotificationRead = useCallback((notifId) => {
    const updated = notifications.map(n =>
      n.id === notifId ? { ...n, read: true } : n
    );
    saveNotifications(updated);
  }, [notifications, saveNotifications]);

  const markAllNotificationsRead = useCallback((userId) => {
    const updated = notifications.map(n =>
      n.userId === userId ? { ...n, read: true } : n
    );
    saveNotifications(updated);
  }, [notifications, saveNotifications]);

  return (
    <DataContext.Provider value={{
      items, addItem, updateItem, deleteItem, toggleSave,
      getMatches, getAllMatches,
      chats, sendMessage, createChat, sendVerificationCode, verifyCode,
      notifications, addNotification, markNotificationRead, markAllNotificationsRead,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
