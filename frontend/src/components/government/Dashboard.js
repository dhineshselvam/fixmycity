import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { reportsAPI, departmentsAPI } from '../../services/api';
import Heatmap from './Heatmap';
import IssueManager from './IssueManager';
import GovNavigation from './GovNavigation';
import AdminNavigation from '../admin/AdminNavigation';
import { getStatusStyle } from '../../utils/constants';

ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // ✅ Get user to determine which navigation to show
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.user_type === 'admin';

  // Get tab from URL query parameter
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get('tab') || 'overview';

  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, reportsRes, departmentsRes] = await Promise.all([
        reportsAPI.getDashboardStats(),
        reportsAPI.getAll(),
        departmentsAPI.getAll(),
      ]);
      setStats(statsRes.data);
      
      // Filter out merged child reports - only show parent reports
      const parentReports = reportsRes.data.filter(report => !report.is_merged);
      setReports(parentReports);
      
      setDepartments(departmentsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // In Dashboard.js

  const getPriorityChartData = () => {
      if (!stats?.priority_breakdown) return null;

      // ✅ Define an explicit color map for priorities
      const priorityColorMap = {
          high: '#ff0000',   // Red
          medium: '#ffa500', // Orange
          low: '#ffcc00',    // Amber/Yellow
      };

      // Sort the data to ensure a consistent order (optional but good practice)
      const sortedPriorities = [...stats.priority_breakdown].sort((a, b) => {
          const order = { high: 1, medium: 2, low: 3 };
          return order[a.priority] - order[b.priority];
      });

      return {
          labels: sortedPriorities.map(item => item.priority.charAt(0).toUpperCase() + item.priority.slice(1)),
          datasets: [{
              data: sortedPriorities.map(item => item.count),
              // ✅ Use the color map to assign the correct color to each priority
              backgroundColor: sortedPriorities.map(item => priorityColorMap[item.priority] || '#cccccc'),
              borderWidth: 2,
              borderColor: '#fff',
          }],
      };
  };


  const getCategoryChartData = () => {
    if (!stats?.category_breakdown) return null;
    return {
      labels: stats.category_breakdown.map(item => item.category__name),
      datasets: [{
        label: 'Issues by Category',
        data: stats.category_breakdown.map(item => item.count),
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 1,
      }],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  if (loading) {
    return (
      <>
        {/* ✅ Conditional Navigation */}
        {isAdmin ? <AdminNavigation /> : <GovNavigation />}
        <div className="container">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h2>Loading dashboard...</h2>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* ✅ Conditional Navigation - Show AdminNavigation for admin, GovNavigation for government */}
      {isAdmin ? <AdminNavigation /> : <GovNavigation />}
      
      <div className="container" style={{ paddingTop: '2rem' }}>
        {/* Show different content based on tab parameter */}
        {activeTab === 'overview' && (
          <>
            <h2 style={{ margin: '0 0 2rem 0' }}>Overview</h2>

            {/* Statistics Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">{stats?.total_reports || 0}</div>
                <div className="stat-label">Total Reports</div>
              </div>
              <div className="stat-card">
                <div className="stat-number" style={{ color: '#dc3545' }}>
                  {stats?.pending_reports || 0}
                </div>
                <div className="stat-label">Pending Issues</div>
              </div>
              <div className="stat-card">
                <div className="stat-number" style={{ color: '#28a745' }}>
                  {stats?.resolved_reports || 0}
                </div>
                <div className="stat-label">Resolved Issues</div>
              </div>
              <div className="stat-card">
                <div className="stat-number" style={{ color: '#ffc107' }}>
                  {departments.length}
                </div>
                <div className="stat-label">Active Departments</div>
              </div>
            </div>

            {/* Charts */}
            <div className="dashboard-grid">
              <div className="card">
                <h3 className="card-header">Issues by Priority</h3>
                <div style={{ height: '300px' }}>
                  {getPriorityChartData() && (
                    <Pie data={getPriorityChartData()} options={chartOptions} />
                  )}
                </div>
              </div>
              <div className="card">
                <h3 className="card-header">Issues by Category</h3>
                <div style={{ height: '300px' }}>
                  {getCategoryChartData() && (
                    <Bar data={getCategoryChartData()} options={chartOptions} />
                  )}
                </div>
              </div>
            </div>

            {/* Recent Issues */}
            <div className="card">
              <h3 className="card-header">Recent Issues</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #eee' }}>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>ID</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Title</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Category</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Priority</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.slice(0, 10).map(report => (
                      <tr key={report.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '0.75rem' }}>{report.id}</td>
                        <td style={{ padding: '0.75rem' }}>{report.title}</td>
                        <td style={{ padding: '0.75rem' }}>{report.category_name}</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span
                            style={{
                              padding: '0.25rem 0.75rem',
                              borderRadius: '12px',
                              fontSize: '0.875rem',
                              fontWeight: '500',
                              display: 'inline-block',
                              ...getStatusStyle(report.status)
                            }}
                          >
                            {report.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <span className={`priority-badge priority-${report.priority}`}>
                            {report.priority}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          {new Date(report.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activeTab === 'heatmap' && <Heatmap />}

        {activeTab === 'manage' && <IssueManager onIssueUpdate={fetchDashboardData} />}
      </div>
    </>
  );
};

export default Dashboard;
