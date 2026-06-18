import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();
const API = 'http://localhost:8000/api';

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(localStorage.getItem('moodle_access'));
  const [loading, setLoading] = useState(true);

  // ── On mount: reload user from API using saved token ─────────────────────
  useEffect(() => {
    const savedToken = localStorage.getItem('moodle_access');
    if (!savedToken) {
      setLoading(false);
      return;
    }

    axios.get(`${API}/auth/user/`, {
      headers: { Authorization: `Bearer ${savedToken}` }
    })
      .then(res => {
        setUser(res.data);
        setToken(savedToken);
        // Also persist username so Projects.js can read it without context
        localStorage.setItem('moodle_username', res.data.username);
      })
      .catch(async () => {
        // Token expired → try refresh
        const refresh = localStorage.getItem('moodle_refresh');
        if (!refresh) { logout(); setLoading(false); return; }
        try {
          const refreshRes = await axios.post(`${API}/token/refresh/`, { refresh });
          const newAccess = refreshRes.data.access;
          localStorage.setItem('moodle_access', newAccess);
          setToken(newAccess);
          const userRes = await axios.get(`${API}/auth/user/`, {
            headers: { Authorization: `Bearer ${newAccess}` }
          });
          setUser(userRes.data);
          localStorage.setItem('moodle_username', userRes.data.username);
        } catch {
          logout();
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const res = await axios.post(`${API}/token/`, { username, password });
    const { access, refresh } = res.data;

    localStorage.setItem('moodle_access', access);
    localStorage.setItem('moodle_refresh', refresh);
    setToken(access);

    const userRes = await axios.get(`${API}/auth/user/`, {
      headers: { Authorization: `Bearer ${access}` }
    });
    setUser(userRes.data);
    // Persist username for cross-tab use
    localStorage.setItem('moodle_username', userRes.data.username);

    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('moodle_access');
    localStorage.removeItem('moodle_refresh');
    localStorage.removeItem('moodle_username');
    setToken(null);
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#f9fafb'
      }}>
        <div style={{
          width: 32, height: 32,
          border: '3px solid #16a34a',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      logout,
      isAuthenticated: !!token && !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);