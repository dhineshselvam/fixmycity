import React from 'react';
import { useLocation } from 'react-router-dom';
import Navigation from './Navigation';

const Layout = ({ children }) => {
  const location = useLocation();
  
  // Don't show navigation for these routes
  const noNavRoutes = ['/government-dashboard', '/dashboard', '/report'];
  const showNav = !noNavRoutes.includes(location.pathname);

  return (
    <div className="app">
      {showNav && <Navigation />}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
