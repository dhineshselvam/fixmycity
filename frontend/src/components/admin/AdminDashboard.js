import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, reportsAPI } from '../../services/api';
import AdminNavigation from './AdminNavigation';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [reportStats, setReportStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const [userStatsRes, reportStatsRes] = await Promise.all([
        adminAPI.getUserStatistics(),
        reportsAPI.getDashboardStats()
      ]);
      setStats(userStatsRes.data);
      setReportStats(reportStatsRes.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
      if (error.response?.status === 403) {
        alert('Access denied. Admin privileges required.');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <AdminNavigation />
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <h2>Loading dashboard...</h2>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminNavigation />
      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '2rem' }}>Admin Dashboard</h2>

        {/* User Statistics */}
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>User Statistics</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1rem'
          }}>
            <div className="stat-card">
              <div className="stat-number">{stats?.total_users || 0}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: '#667eea' }}>
                {stats?.total_citizens || 0}
              </div>
              <div className="stat-label">Citizens</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: '#28a745' }}>
                {stats?.active_government || 0}
              </div>
              <div className="stat-label">Active Government Staff</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: '#dc3545' }}>
                {stats?.inactive_government || 0}
              </div>
              <div className="stat-label">Inactive Government Staff</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: '#ffc107' }}>
                {stats?.users_this_month || 0}
              </div>
              <div className="stat-label">New Users This Month</div>
            </div>
          </div>
        </div>

        {/* Report Statistics */}
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Report Statistics</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1rem'
          }}>
            <div className="stat-card">
              <div className="stat-number">{reportStats?.total_reports || 0}</div>
              <div className="stat-label">Total Reports</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: '#ffc107' }}>
                {reportStats?.pending_reports || 0}
              </div>
              <div className="stat-label">Pending Reports</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: '#28a745' }}>
                {reportStats?.resolved_reports || 0}
              </div>
              <div className="stat-label">Resolved Reports</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: '#667eea' }}>
                {reportStats?.total_citizen_reports || 0}
              </div>
              <div className="stat-label">Total Citizen Reports</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/admin/users/create')}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '1rem'
              }}
            >
              ➕ Create Government User
            </button>
            <button
              onClick={() => navigate('/admin/users')}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '1rem'
              }}
            >
              👥 Manage Users
            </button>
            <button
              onClick={() => navigate('/government')}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#17a2b8',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '1rem'
              }}
            >
              📊 View Government Dashboard
            </button>
          </div>
        </div>

        {/* Priority Breakdown */}
        {reportStats?.priority_breakdown && reportStats.priority_breakdown.length > 0 && (
          <div className="card" style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Priority Distribution</h3>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              {reportStats.priority_breakdown.map(item => (
                <div key={item.priority} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '4px',
                    background: item.priority === 'high' ? '#dc3545' : item.priority === 'medium' ? '#fd7e14' : '#ffc107'
                  }}></div>
                  <span style={{ fontWeight: '500' }}>
                    {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}: {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminDashboard;
