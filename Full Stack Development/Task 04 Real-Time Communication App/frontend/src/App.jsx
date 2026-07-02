import { Route, Routes, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import ChatPage from './pages/Chat';
import './App.css';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="app-loading">Loading chat experience…</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" replace />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/" replace />} />
      <Route path="/" element={user ? <ChatPage /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}

export default App;
