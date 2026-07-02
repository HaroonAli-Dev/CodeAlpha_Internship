import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('chat_user')) || null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('chat_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      localStorage.setItem('chat_token', token);
      fetchProfile();
      return;
    }

    delete api.defaults.headers.common.Authorization;
    localStorage.removeItem('chat_token');
    setUser(null);
    setLoading(false);
  }, [token]);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
      localStorage.setItem('chat_user', JSON.stringify(response.data));
    } catch (error) {
      console.error('Unable to fetch profile', error?.response?.data || error.message);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    setToken(response.data.token);
    setUser(response.data.user);
    localStorage.setItem('chat_user', JSON.stringify(response.data.user));
    navigate('/');
  };

  const register = async (payload) => {
    const response = await api.post('/auth/register', payload);
    setToken(response.data.token);
    setUser(response.data.user);
    localStorage.setItem('chat_user', JSON.stringify(response.data.user));
    navigate('/');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('chat_user');
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
