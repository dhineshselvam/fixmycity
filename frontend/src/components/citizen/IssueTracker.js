import React, { useState, useEffect } from 'react';
import { reportsAPI, categoriesAPI, departmentsAPI } from '../../services/api';
import { ISSUE_STATUS, getStatusStyle } from '../../utils/constants';
import CitizenNavigation from './CitizenNavigation';

const IssueTracker = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    department: '',
    search: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [reports, filters]);

  const fetchData = async () => {
    try {
      const [reportsRes, categoriesRes, departmentsRes] = await Promise.all([
        reportsAPI.getAll(),
        categoriesAPI.getAll(),
        departmentsAPI.getAll(),
      ]);
      
      setReports(reportsRes.data);
      setCategories(categoriesRes.data);
      setDepartments(departmentsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = reports;

    if (filters.status) {
      filtered = filtered.filter(report => report.status === filters.status);
    }
    if (filters.category) {
      filtered = filtered.filter(report => report.category.toString() === filters.category);
    }
    if (filters.department) {
      filtered = filtered.filter(report => report.assigned_department?.toString() === filters.department);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(report => 
        report.title.toLowerCase().includes(searchLower) ||
        report.description.toLowerCase().includes(searchLower) ||
        report.address.toLowerCase().includes(searchLower)
      );
    }

    setFilteredReports(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <>
        <CitizenNavigation />
        <div className="container">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h2>Loading issues...</h2>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <CitizenNavigation />
      <div className="container">
        <h2 style={{ margin: '2rem 0 1rem 0' }}>Track My Issues</h2>
        
        {/* Filters */}
        <div className="filters">
          <div className="filter-row">
            <div className="filter-group">
              <label>Search</label>
              <input
                type="text"
                name="search"
                className="form-control"
                placeholder="Search by title, description, or address"
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>
            
            <div className="filter-group">
              <label>Status</label>
              <select
                name="status"
                className="form-control"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">All Statuses</option>
                <option value={ISSUE_STATUS.SUBMITTED}>Submitted</option>
                <option value={ISSUE_STATUS.ACKNOWLEDGED}>Acknowledged</option>
                <option value={ISSUE_STATUS.IN_PROGRESS}>In Progress</option>
                <option value={ISSUE_STATUS.RESOLVED}>Resolved</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Category</label>
              <select
                name="category"
                className="form-control"
                value={filters.category}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Department</label>
              <select
                name="department"
                className="form-control"
                value={filters.department}
                onChange={handleFilterChange}
              >
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div style={{ marginBottom: '1rem', color: '#666' }}>
          Showing {filteredReports.length} of {reports.length} issues
        </div>

        {filteredReports.length === 0 ? (
          <div className="card">
            <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
              No issues found matching your criteria.
            </div>
          </div>
        ) : (
          <div>
            {filteredReports.map(report => (
              <div key={report.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                  <div>
                    <h3 className="card-header" style={{ margin: 0, fontSize: '1.25rem' }}>
                      {report.title}
                    </h3>
                    <p style={{ color: '#666', margin: '0.5rem 0' }}>
                      ID: #{report.id} | Category: {report.category_name}
                    </p>
                  </div>
                  <div>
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


                  </div>
                </div>

                <p style={{ marginBottom: '1rem' }}>{report.description}</p>
                
                {report.address && (
                  <p style={{ color: '#666', marginBottom: '1rem' }}>
                    📍 {report.address}
                  </p>
                )}

                {report.photo && (
                  <div style={{ marginBottom: '1rem' }}>
                    {console.log('Photo URL:', report.photo)}
                    <strong style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: '#495057' }}>
                      📷 Issue Image:
                    </strong>
                    <img 
                      src={report.photo.startsWith('http') ? report.photo : `http://localhost:8000${report.photo.startsWith('/') ? '' : '/'}${report.photo}`}
                      alt="Issue"
                      style={{ 
                        maxWidth: '250px', 
                        maxHeight: '180px',
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '2px solid #e9ecef',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        cursor: 'pointer',
                        transition: 'transform 0.2s ease'
                      }}
                      onClick={(e) => window.open(e.target.src, '_blank')}
                      onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
                      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                      onError={(e) => e.target.style.display = 'none'}
                      title="Click to view full size"
                    />
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.875rem', color: '#666' }}>
                  <div>
                    <strong>Reported:</strong> {formatDate(report.created_at)}
                  </div>
                  <div>
                    <strong>Last Updated:</strong> {formatDate(report.updated_at)}
                  </div>
                  <div>
                    <strong>Department:</strong> {report.department_name || 'Not assigned'}
                  </div>
                  {report.resolved_at && (
                    <div>
                      <strong>Resolved:</strong> {formatDate(report.resolved_at)}
                    </div>
                  )}
                </div>

                {report.status_updates && report.status_updates.length > 0 && (
                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #eee' }}>
                    <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Status History:</strong>
                    {report.status_updates.slice(0, 3).map(update => (
                      <div key={update.id} style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>
                        {formatDate(update.created_at)}: {update.old_status} → {update.new_status}
                        {update.comment && ` - ${update.comment}`}
                      </div>
                    ))}
                    {report.status_updates.length > 3 && (
                      <div style={{ fontSize: '0.875rem', color: '#007bff', fontStyle: 'italic' }}>
                        ... and {report.status_updates.length - 3} more updates
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default IssueTracker;
