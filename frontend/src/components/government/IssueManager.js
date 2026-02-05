import React, { useState, useEffect, useMemo } from 'react';
import { reportsAPI, categoriesAPI, departmentsAPI } from '../../services/api';
import { getStatusStyle } from '../../utils/constants';
import { ISSUE_STATUS } from '../../utils/constants';
import { useAuth } from '../../contexts/AuthContext';  // Import useAuth

const IssueManager = ({ onIssueUpdate }) => {
  const { user } = useAuth(); // Get the logged-in user

  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showMergedModal, setShowMergedModal] = useState(false);
  const [mergedReports, setMergedReports] = useState([]);
  const [newStatus, setNewStatus] = useState('');
  const [comment, setComment] = useState('');

  // Filter states
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    department: '',
    priority: '',
    search: '',
  });

  // ✅ CORRECTED useEffect Hook
  useEffect(() => {
    // Only fetch data if a user is logged in
    if (user) {
      // 1. Reset all filters to their default state
      clearFilters(); 
      // 2. Fetch fresh data for the new user
      fetchData();
    }
  }, [user]); // <-- This now depends on the user object


  useEffect(() => {
    applyFilters();
  }, [reports, filters, user]);

  // ✅ ADD THIS ENTIRE BLOCK
  const departmentCategories = useMemo(() => {
    if (!user || !categories.length) {
        return [];
    }
    if (user.user_type === 'admin') {
        return categories; // Admins see all categories.
    }
    if (user.user_type === 'government' && user.department) {
        // Government staff only see categories for their department.
        return categories.filter(category => category.department === user.department);
    }
    return []; // Default to empty if no specific role matches.
  }, [user, categories]);

    // ... (after the departmentCategories useMemo hook)

  // ✅ ADD THIS NEW BLOCK for department filtering
  const filteredDepartments = useMemo(() => {
    if (!user || !departments.length) {
      return [];
    }
    if (user.user_type === 'admin') {
      return departments; // Admins see all departments
    }
    if (user.user_type === 'government' && user.department) {
      // Government staff only see their own department in the filter
      return departments.filter(dept => dept.id === user.department);
    }
    return [];
  }, [user, departments]);


  const fetchData = async () => {
    try {
      const [reportsRes, categoriesRes, departmentsRes] = await Promise.all([
        reportsAPI.getAll(),
        categoriesAPI.getAll(),
        departmentsAPI.getAll(),
      ]);
        const fetchData = async () => {
    // ... your existing fetchData function
  };

  


      // Filter out merged child reports - only show parent reports
      const parentReports = reportsRes.data.filter(report => !report.is_merged);
      setReports(parentReports);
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
    // Apply department filter ONLY if user is admin
    if (user?.user_type === 'admin' && filters.department) {
      filtered = filtered.filter(report => report.assigned_department?.toString() === filters.department);
    }
    if (filters.priority) {
      filtered = filtered.filter(report => report.priority === filters.priority);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(report =>
        report.title.toLowerCase().includes(searchLower) ||
        report.description.toLowerCase().includes(searchLower) ||
        (report.address && report.address.toLowerCase().includes(searchLower)) ||
        report.citizen_name.toLowerCase().includes(searchLower)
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

  const clearFilters = () => {
    setFilters({
      status: '',
      category: '',
      department: '',
      priority: '',
      search: '',
    });
  };

  const handleStatusUpdate = async () => {
    try {
      await reportsAPI.updateStatus(selectedReport.id, {
        status: newStatus,
        comment: comment
      });

      setShowStatusModal(false);
      setSelectedReport(null);
      setNewStatus('');
      setComment('');
      fetchData();
      if (onIssueUpdate) onIssueUpdate();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

    const fetchMergedReports = async (reportId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/reports/${reportId}/merged_reports/`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('access_token')}` }
      });
      const data = await response.json();

      // ✅ ADD THIS DEBUG LOG
      console.log('📊 Backend returned:', data);
      console.log('📊 Number of reports:', data.all_reports?.length);
      console.log('📊 Report IDs:', data.all_reports?.map(r => r.id));
      // Use the new, complete list from the 'all_reports' key.
      setMergedReports(data.all_reports || []);
      setShowMergedModal(true);
    } catch (error) {
      console.error('Error fetching merged reports:', error);
    }
  };

  const getPriorityBadgeClass = (priority) => `priority-badge priority-${priority}`;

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
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading issues...</div>;
  }

  return (
    <div>
      <h2 style={{ margin: '0 0 2rem 0' }}>Manage Issues</h2>

      {/* Filters */}
      <div className="filters">
        <div className="filter-row">
          <div className="filter-group">
            <label>Search</label>
            <input
              type="text"
              name="search"
              className="form-control"
              placeholder="Search by title, description, address, or citizen"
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
            <label>Priority</label>
            <select
              name="priority"
              className="form-control"
              value={filters.priority}
              onChange={handleFilterChange}
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* ✅ REPLACE THIS ENTIRE FILTER GROUP */}
          <div className="filter-group">
            <label>Category</label>
            <select
              name="category"
              className="form-control"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">
                {user?.user_type === 'admin' ? 'All Categories' : 'All Categories'}
              </option>
              {departmentCategories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>


          
          {/* Department filter is now visible to admins and government staff */}
          <div className="filter-group">
            <label>Department</label>
            <select
              name="department"
              className="form-control"
              value={filters.department}
              onChange={handleFilterChange}
              // Disable for government users since they only have one option
              disabled={user?.user_type === 'government'}
            >
              {/* Admin gets a default "All" option */}
              {user?.user_type === 'admin' && (
                <option value="">All Departments</option>
              )}
              
              {/* Render the dynamically filtered departments */}
              {filteredDepartments.map(dept => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>


          <div className="filter-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              onClick={clearFilters}
              style={{
                padding: '0.5rem 1rem',
                background: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Showing filtered report counts */}
      <div style={{ marginBottom: '1rem', color: '#666', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Showing {filteredReports.length} of {reports.length} issues</span>
        {(filters.status || filters.category || filters.department || filters.priority || filters.search) && (
          <span style={{ fontSize: '0.875rem', color: '#667eea' }}>
            🔍 Filters active
          </span>
        )}
      </div>

      {/* Render filtered reports */}
      {filteredReports.length === 0 ? (
        <div className="card">
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            No issues found matching your criteria.
          </div>
        </div>
      ) : (
        <div>
          {filteredReports.map(report => (
            <div key={report.id} className="card" style={{ position: 'relative', padding: '1rem', marginBottom: '1rem' }}>
              

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                <div>
                  <h3 className="card-header" style={{ margin: 0, fontSize: '1.25rem' }}>
                    {report.title}
                  </h3>
                  <p style={{ color: '#666', margin: '0.5rem 0' }}>
                    ID: #{report.id} | Category: {report.category_name} | Reported by: {report.citizen_name}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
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
                  <span className={getPriorityBadgeClass(report.priority)}>
                    {report.priority}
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
                  <img
                    src={report.photo.startsWith('http') ? report.photo : `http://localhost:8000${report.photo}`}
                    alt="Issue"
                    style={{
                      maxWidth: '250px',
                      maxHeight: '180px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      border: '2px solid #e9ecef'
                    }}
                    onError={(e) => e.target.style.display = 'none'}
                  />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.875rem', color: '#666', marginBottom: '1rem' }}>
                <div>
                  <strong>Reported:</strong> {formatDate(report.created_at)}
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

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => {
                    setSelectedReport(report);
                    setNewStatus(report.status);
                    setShowStatusModal(true);
                  }}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  Update Status
                </button>

                {report.user_report_count > 1 && (
                  <button
                    onClick={() => fetchMergedReports(report.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <span>📋</span> Show All Reports 
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Status Update Modal */}
      {showStatusModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '10px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <h3>Update Issue Status</h3>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                New Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '5px',
                  border: '1px solid #ddd'
                }}
              >
                <option value="submitted">Submitted</option>
                <option value="acknowledged">Acknowledged</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Comment (Optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment about this status change..."
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '5px',
                  border: '1px solid #ddd',
                  minHeight: '100px'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowStatusModal(false);
                  setSelectedReport(null);
                  setComment('');
                }}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Merged Reports Modal */}
      {showMergedModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '10px',
            width: '90%',
            maxWidth: '800px',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <h3 style={{ marginBottom: '1.5rem' }}>All Reports for This Issue ({mergedReports.length + 1} total)</h3>
            
            {mergedReports.length === 0 ? (
              <p>No additional reports found.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {mergedReports.map((report, index) => (
                  <div key={report.id} style={{ border: '1px solid #e9ecef', borderRadius: '8px', padding: '1rem', backgroundColor: '#f8f9fa' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <strong>Report #{index + 1}</strong>
                      <span style={{ fontSize: '0.875rem', color: '#666' }}>
                        ID: {report.id}
                      </span>
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <strong>Reported by:</strong> {report.citizen_name}
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <strong>Date:</strong> {formatDate(report.created_at)}
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <strong>Description:</strong> {report.description}
                    </div>
                    {report.photo && (
                      <div>
                        <strong>Photo:</strong>
                        <img
                          src={report.photo.startsWith('http') ? report.photo : `http://localhost:8000${report.photo}`}
                          alt="Report"
                          style={{ maxWidth: '200px', maxHeight: '150px', marginTop: '0.5rem', borderRadius: '5px', objectFit: 'cover' }}
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => {
                setShowMergedModal(false);
                setMergedReports([]);
              }}
              style={{
                marginTop: '1.5rem',
                padding: '0.5rem 1.5rem',
                background: '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueManager;
