import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import AuditLogs from './pages/AuditLogs';
import UserManagement from './pages/UserManagement';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  const handleLogin = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  if (!token) {
    return <Login onLogin={handleLogin} apiBase={API_BASE} />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          <h1>🏢 Enterprise SaaS Dashboard</h1>
        </div>
        <div className="nav-menu">
          <button className={currentPage === 'dashboard' ? 'active' : ''} onClick={() => setCurrentPage('dashboard')}>
            Dashboard
          </button>
          <button className={currentPage === 'settings' ? 'active' : ''} onClick={() => setCurrentPage('settings')}>
            Settings
          </button>
          <button className={currentPage === 'audit' ? 'active' : ''} onClick={() => setCurrentPage('audit')}>
            Audit Logs
          </button>
          {user?.role === 'admin' && (
            <button className={currentPage === 'users' ? 'active' : ''} onClick={() => setCurrentPage('users')}>
              Users
            </button>
          )}
          <button className="logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="container">
        {currentPage === 'dashboard' && <Dashboard user={user} apiBase={API_BASE} />}
        {currentPage === 'settings' && <Settings user={user} apiBase={API_BASE} />}
        {currentPage === 'audit' && <AuditLogs user={user} apiBase={API_BASE} />}
        {currentPage === 'users' && user?.role === 'admin' && <UserManagement user={user} apiBase={API_BASE} />}
      </main>
    </div>
  );
}

export default App;
