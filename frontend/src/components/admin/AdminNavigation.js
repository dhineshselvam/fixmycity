import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const AdminNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;
  
  // ✅ Check if we're on government dashboard with specific tab
  const isGovTab = (tab) => {
    return location.pathname === '/government' && new URLSearchParams(location.search).get('tab') === tab;
  };
  
  const isGovOverview = () => {
    return location.pathname === '/government' && (!new URLSearchParams(location.search).get('tab') || new URLSearchParams(location.search).get('tab') === 'overview');
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '1rem 2rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: '100%',
        margin: '0 auto'
      }}>
        {/* ✅ LEFT: App Name */}
        <Link to="/admin" style={{ textDecoration: 'none' }}>
          <h2 style={{ color: 'white', margin: 0, fontSize: '1.5rem' }}>
            FixMyCity
          </h2>
        </Link>
        
        {/* ✅ CENTER: Navigation Links */}
        <div style={{ 
          display: 'flex', 
          gap: '1rem',
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)'
        }}>
          <Link
            to="/admin"
            style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              background: isActive('/admin') ? 'rgba(255,255,255,0.2)' : 'transparent',
              fontWeight: isActive('/admin') ? '600' : '400',
              transition: 'background 0.2s'
            }}
          >
            Home
          </Link>
          
          <Link
            to="/admin/users"
            style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              background: (isActive('/admin/users') || isActive('/admin/users/create')) ? 'rgba(255,255,255,0.2)' : 'transparent',
              fontWeight: (isActive('/admin/users') || isActive('/admin/users/create')) ? '600' : '400',
              transition: 'background 0.2s'
            }}
          >
            User Management
          </Link>
          
          <Link
            to="/government?tab=overview"
            style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              background: isGovOverview() ? 'rgba(255,255,255,0.2)' : 'transparent',
              fontWeight: isGovOverview() ? '600' : '400',
              transition: 'background 0.2s'
            }}
          >
            Overview
          </Link>
          
          <Link
            to="/government?tab=manage"
            style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              background: isGovTab('manage') ? 'rgba(255,255,255,0.2)' : 'transparent',
              fontWeight: isGovTab('manage') ? '600' : '400',
              transition: 'background 0.2s'
            }}
          >
            Manage Issues
          </Link>
          
          <Link
            to="/government?tab=heatmap"
            style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              background: isGovTab('heatmap') ? 'rgba(255,255,255,0.2)' : 'transparent',
              fontWeight: isGovTab('heatmap') ? '600' : '400',
              transition: 'background 0.2s'
            }}
          >
            Heatmap
          </Link>
        </div>

        {/* ✅ RIGHT: User Info + Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'white' }}>
          <span style={{ fontSize: '0.875rem' }}>
            {user.username} (Admin)
          </span>
          <button
            onClick={handleLogout}
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.3)'}
            onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavigation;
