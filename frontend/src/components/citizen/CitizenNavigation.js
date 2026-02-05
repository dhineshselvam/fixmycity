import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const CitizenNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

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
        {/* ✅ LEFT: App Name Only */}
        <Link to="/citizen" style={{ textDecoration: 'none' }}>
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
            to="/citizen"
            style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              background: isActive('/citizen') ? 'rgba(255,255,255,0.2)' : 'transparent',
              fontWeight: isActive('/citizen') ? '600' : '400',
              transition: 'background 0.2s'
            }}
          >
            Report Form
          </Link>
          
          <Link
            to="/citizen/map"
            style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              background: isActive('/citizen/map') ? 'rgba(255,255,255,0.2)' : 'transparent',
              fontWeight: isActive('/citizen/map') ? '600' : '400',
              transition: 'background 0.2s'
            }}
          >
            Map View
          </Link>
          
          <Link
            to="/citizen/track"
            style={{
              color: 'white',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '5px',
              background: isActive('/citizen/track') ? 'rgba(255,255,255,0.2)' : 'transparent',
              fontWeight: isActive('/citizen/track') ? '600' : '400',
              transition: 'background 0.2s'
            }}
          >
            Track Issues
          </Link>
        </div>

        {/* ✅ RIGHT: User Info + Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'white' }}>
          <span style={{ fontSize: '0.875rem' }}>
            {user.username || 'Citizen'}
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

export default CitizenNavigation;
