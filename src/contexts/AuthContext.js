import { createContext, useContext, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('moodle_access'));

  const login = async (username, password) => {
    const res = await axios.post('http://localhost:8000/api/token/', { username, password });
    localStorage.setItem('moodle_access', res.data.access);
    localStorage.setItem('moodle_refresh', res.data.refresh);
    setToken(res.data.access);
    const userRes = await axios.get('http://localhost:8000/api/auth/user/', {
      headers: { Authorization: `Bearer ${res.data.access}` }
    });
    setUser(userRes.data);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('moodle_access');
    localStorage.removeItem('moodle_refresh');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);