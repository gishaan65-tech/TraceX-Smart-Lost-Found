import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'tracex_auth';
const USERS_KEY = 'tracex_users';

const defaultUsers = [
  {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@tracex.io',
    password: 'admin123',
    role: 'admin',
    avatar: null,
    phone: '+1 (555) 000-0001',
    department: 'Administration',
    joinedAt: '2025-01-15',
  },
  {
    id: 'user-1',
    name: 'Ishaan Sharma',
    email: 'ishaan@college.edu',
    password: 'user123',
    role: 'student',
    avatar: null,
    phone: '+91 98765 43210',
    department: 'Computer Science',
    joinedAt: '2025-08-20',
  },
  {
    id: 'user-2',
    name: 'Priya Patel',
    email: 'priya@college.edu',
    password: 'user123',
    role: 'student',
    avatar: null,
    phone: '+91 87654 32109',
    department: 'Electronics',
    joinedAt: '2025-09-01',
  },
  {
    id: 'user-3',
    name: 'Arjun Mehta',
    email: 'arjun@college.edu',
    password: 'user123',
    role: 'student',
    avatar: null,
    phone: '+91 76543 21098',
    department: 'Mechanical',
    joinedAt: '2025-09-10',
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const storedUsers = localStorage.getItem(USERS_KEY);
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    } else {
      setUsers(defaultUsers);
      localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    }
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const found = allUsers.find(u => u.email === email && u.password === password);
    if (found) {
      const userData = { ...found };
      delete userData.password;
      setUser(userData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      return { success: true, user: userData };
    }
    return { success: false, error: 'Invalid email or password' };
  };

  const signup = (name, email, password, department) => {
    const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (allUsers.find(u => u.email === email)) {
      return { success: false, error: 'Email already registered' };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      role: 'student',
      avatar: null,
      phone: '',
      department: department || 'Not specified',
      joinedAt: new Date().toISOString().split('T')[0],
    };
    const updated = [...allUsers, newUser];
    localStorage.setItem(USERS_KEY, JSON.stringify(updated));
    setUsers(updated);
    const userData = { ...newUser };
    delete userData.password;
    setUser(userData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    return { success: true, user: userData };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const updateProfile = (updates) => {
    const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const idx = allUsers.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      allUsers[idx] = { ...allUsers[idx], ...updates };
      localStorage.setItem(USERS_KEY, JSON.stringify(allUsers));
      setUsers(allUsers);
      const userData = { ...allUsers[idx] };
      delete userData.password;
      setUser(userData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    }
  };

  const getAllUsers = () => {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]').map(u => {
      const { password, ...rest } = u;
      return rest;
    });
  };

  const blockUser = (userId) => {
    const allUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const idx = allUsers.findIndex(u => u.id === userId);
    if (idx !== -1) {
      allUsers[idx].blocked = !allUsers[idx].blocked;
      localStorage.setItem(USERS_KEY, JSON.stringify(allUsers));
      setUsers(allUsers);
    }
  };

  return (
    <AuthContext.Provider value={{
      user, loading, login, signup, logout, updateProfile,
      getAllUsers, blockUser, isAdmin: user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
