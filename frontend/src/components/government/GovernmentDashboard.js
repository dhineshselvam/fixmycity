import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import GovNavigation from './GovNavigation'; // Import new navigation

const GovernmentDashboard = () => {
  const { user } = useAuth();

  const dashboardItems = [
    {
      title: '📊 View Dashboard',
      description: 'View statistics, charts, and heatmap of all civic issues',
      link: '/dashboard',
      color: '#667eea',
      icon: '📊'
    },
    {
      title: '🗺️ Issues Map',
      description: 'View all reported issues on an interactive map',
      link: '/',
      color: '#17a2b8',
      icon: '🌍'
    },
    {
      title: '📋 Track All Reports',
      description: 'View, filter, and manage all submitted reports',
      link: '/track',
      color: '#28a745',
      icon: '👁️'
    }
  ];

  return (
    <>
      <GovNavigation />
      <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
        {/* Header Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '3rem 0',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <div className="container">
            <h1 style={{ margin: 0, fontSize: '2.5rem' }}>
              Welcome, {user?.first_name || user?.username}! 👋
            </h1>
            <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9, fontSize: '1.1rem' }}>
              Government Dashboard - Manage civic issues efficiently
            </p>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="container" style={{ padding: '3rem 0' }}>
          {/* Quick Actions */}
          <div style={{ marginBottom: '3rem' }}>
            <h2 style={{ marginBottom: '2rem', color: '#495057' }}>🚀 Quick Actions</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem'
            }}>
              {dashboardItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.link}
                  style={{
                    textDecoration: 'none',
                    background: 'white',
                    padding: '2rem',
                    borderRadius: '15px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                    transition: 'all 0.3s ease',
                    border: '1px solid #e9ecef',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '4px',
                    height: '100%',
                    background: item.color
                  }} />
                  
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                    {item.icon}
                  </div>
                  
                  <h3 style={{
                    margin: '0 0 1rem 0',
                    color: '#495057',
                    fontSize: '1.25rem'
                  }}>
                    {item.title}
                  </h3>
                  
                  <p style={{
                    margin: 0,
                    color: '#6c757d',
                    lineHeight: '1.5'
                  }}>
                    {item.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* User Info Card */}
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '15px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ marginBottom: '1.5rem', color: '#495057' }}>👤 Staff Information</h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem'
            }}>
              <div>
                <strong style={{ color: '#495057' }}>Name:</strong>
                <br />
                <span style={{ color: '#6c757d' }}>
                  {user?.first_name} {user?.last_name}
                </span>
              </div>
              <div>
                <strong style={{ color: '#495057' }}>Username:</strong>
                <br />
                <span style={{ color: '#6c757d' }}>{user?.username}</span>
              </div>
              <div>
                <strong style={{ color: '#495057' }}>Email:</strong>
                <br />
                <span style={{ color: '#6c757d' }}>{user?.email}</span>
              </div>
              <div>
                <strong style={{ color: '#495057' }}>Role:</strong>
                <br />
                <span style={{ color: '#6c757d' }}>Government Staff</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default GovernmentDashboard;
