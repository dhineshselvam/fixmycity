import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navigation = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-content">
        <div className="nav-brand">
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
            FixMyCity
          </Link>
        </div>
        <ul className="nav-links">
          <li>
            <Link 
              to="/report" 
              className={isActive('/report') ? 'active' : ''}
            >
              Home
            </Link>
          </li>
          <li>
            <Link 
              to="/" 
              className={isActive('/') ? 'active' : ''}
            >
              Map View
            </Link>
          </li>
          
          <li>
            <Link 
              to="/track" 
              className={isActive('/track') ? 'active' : ''}
            >
              Track Issues
            </Link>
          </li>
          <li>
            <Link 
              to="/dashboard" 
              className={isActive('/dashboard') ? 'active' : ''}
            >
              Dashboard
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;