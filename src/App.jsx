import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import PostItem from './pages/PostItem';
import ItemDetail from './pages/ItemDetail';
import MapPage from './pages/MapPage';
import ChatPage from './pages/ChatPage';
import SavedItems from './pages/SavedItems';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main
        key={location.pathname}
        className="animate-fade-in"
        style={{ paddingTop: 72, minHeight: 'calc(100vh - 72px)' }}
      >
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Landing />} />
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/post" element={
            <ProtectedRoute><PostItem /></ProtectedRoute>
          } />
          <Route path="/item/:id" element={
            <ProtectedRoute><ItemDetail /></ProtectedRoute>
          } />
          <Route path="/map" element={
            <ProtectedRoute><MapPage /></ProtectedRoute>
          } />
          <Route path="/chat" element={
            <ProtectedRoute><ChatPage /></ProtectedRoute>
          } />
          <Route path="/chat/:chatId" element={
            <ProtectedRoute><ChatPage /></ProtectedRoute>
          } />
          <Route path="/saved" element={
            <ProtectedRoute><SavedItems /></ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
