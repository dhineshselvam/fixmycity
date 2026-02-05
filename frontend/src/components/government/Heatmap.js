import React, { useState, useEffect, useMemo } from 'react'; 
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat'; 
import 'leaflet/dist/leaflet.css';
import { reportsAPI, categoriesAPI, departmentsAPI } from '../../services/api';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../../utils/constants';
import { ISSUE_STATUS } from '../../utils/constants';
import { useAuth } from '../../contexts/AuthContext';  // <-- import AuthContext

const DEPARTMENT_ICONS = {
  'Public Works': '🛠️',
  'Sanitation': '🚮',
  'Transportation': '🚗',
  'Parks & Recreation': '🌳',
  'Electricity Board': '⚡',
  'Water & Drainage': '💧',
  'Police Department': '👮',
  'Health Department': '🏥',
  'Environmental Authority': '🌍',
  'General Administration': '🏛️'
};

const createDepartmentIcon = (departmentName, color) => {
  const emoji = DEPARTMENT_ICONS[departmentName] || '📍';
  return L.divIcon({
    className: 'custom-department-icon',
    html: `
      <div style="position: relative; width: 40px; height: 40px;">
        <div style="position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-top: 12px solid ${color};"></div>
        <div style="position: absolute; top: 0; left: 50%; transform: translateX(-50%); background: ${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">${emoji}</div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
};

const HeatLayer = ({ points }) => {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;

    const heatPoints = points.map(point => [point.lat, point.lng, point.weight]);

    const heat = L.heatLayer(heatPoints, {
      radius: 30,
      blur: 20,
      maxZoom: 15,
      max: 5.0,
      minOpacity: 0.5,
      gradient: {
        0.0: '#0000ff',
        0.2: '#00ffff',
        0.4: '#00ff00',
        0.6: '#ffff00',
        0.8: '#ff8800',
        1.0: '#ff0000'
      }
    }).addTo(map);

    return () => {
      map.removeLayer(heat);
    };
  }, [map, points]);

  return null;
};

const IssueMarkers = ({ points, departments }) => {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;

    const markers = [];

    points.forEach(point => {
      const department = departments.find(d => d.id === point.department_id);
      const departmentName = department?.name || 'General Administration';
      const color = point.color || '#667eea';

      const icon = createDepartmentIcon(departmentName, color);

      const marker = L.marker([point.lat, point.lng], { icon })
        .bindPopup(`
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-width: 250px; padding: 0.5rem;">
            <div style="font-size: 1rem; font-weight: 600; color: #333; margin-bottom: 0.75rem; border-bottom: 2px solid ${color}; padding-bottom: 0.5rem;">${point.title}</div>
            <div style="font-size: 0.875rem; line-height: 1.6;">
              <div style="margin-bottom: 0.4rem;"><strong style="color: #555;">📁 Category:</strong> <span style="color: #333;">${point.category}</span></div>
              <div style="margin-bottom: 0.4rem;"><strong style="color: #555;">${DEPARTMENT_ICONS[departmentName] || '🏛️'} Department:</strong> <span style="color: #333;">${departmentName}</span></div>
              <div style="margin-bottom: 0.4rem;"><strong style="color: #555;">📊 Status:</strong> <span style="background: ${getStatusColorForPopup(point.status)}; color: white; padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 500;">${point.status.replace('_', ' ').toUpperCase()}</span></div>
              <div style="margin-bottom: 0.4rem;"><strong style="color: #555;">⚠️ Priority:</strong> <span style="color: ${getPriorityColorForPopup(point.priority)}; font-weight: 600; text-transform: uppercase;">${point.priority}</span></div>
              ${point.user_report_count > 1 ? `<div style="margin-top: 0.75rem; padding: 0.5rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 6px; text-align: center; font-weight: 600; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">👥 ${point.user_report_count} Citizens Reported</div>` : ''}
            </div>
          </div>`)
        .addTo(map);

      markers.push(marker);
    });

    return () => {
      markers.forEach(marker => map.removeLayer(marker));
    };
  }, [map, points, departments]);

  return null;
};

const getStatusColorForPopup = (status) => {
  const colors = {
    'submitted': '#d4cd4a',
    'acknowledged': '#3cd1d6',
    'in_progress': '#d6723c',
    'resolved': '#28a745'
  };
  return colors[status] || '#6c757d';
};

const getPriorityColorForPopup = (priority) => {
  const colors = {
    'high': '#dc3545',
    'medium': '#fd7e14',
    'low': '#ffc107'
  };
  return colors[priority] || '#6c757d';
};

const Heatmap = () => {
  const { user } = useAuth();  // Get current user with role info

  const [heatmapData, setHeatmapData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    status: '',
    category: '',
    department: '',
    priority: '',
    search: '',
  });
  // ✅ 2. ADD THIS HOOK FOR DYNAMIC CATEGORY FILTERING
  const departmentCategories = useMemo(() => {
    if (!user || !categories.length) {
      return [];
    }
    if (user.user_type === 'admin') {
      return categories; // Admins see all categories
    }
    if (user.user_type === 'government' && user.department) {
      // Government staff see only categories for their department
      return categories.filter(category => category.department === user.department);
    }
    return [];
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


  // ✅ CORRECTED useEffect Hook
  useEffect(() => {
    // Only run if the user object is available
    if (user) {
      // 1. Reset filters when the user changes
      clearFilters(); 
      // 2. Fetch new data
      fetchData();
    }
  }, [user]); // <-- This now correctly depends on the user object


  useEffect(() => {
    applyFilters();
  }, [heatmapData, filters]);

  const fetchData = async () => {
    try {
      const [heatmapRes, categoriesRes, departmentsRes] = await Promise.all([
        reportsAPI.getHeatmapData(),
        categoriesAPI.getAll(),
        departmentsAPI.getAll(),
      ]);
      setHeatmapData(heatmapRes.data);
      setCategories(categoriesRes.data);
      setDepartments(departmentsRes.data);
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = heatmapData;

    if (filters.status) {
      filtered = filtered.filter(point => point.status === filters.status);
    }
    if (filters.priority) {
      filtered = filtered.filter(point => point.priority === filters.priority);
    }
    if (filters.category) {
      filtered = filtered.filter(point => {
        return point.category.toLowerCase() === categories.find(c => c.id.toString() === filters.category)?.name.toLowerCase();
      });
    }
    if (user?.user_type === 'admin' && filters.department) {
      filtered = filtered.filter(point => point.department_id?.toString() === filters.department);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(point =>
        point.title.toLowerCase().includes(searchLower) ||
        point.category.toLowerCase().includes(searchLower)
      );
    }

    setFilteredData(filtered);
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

  const getPriorityStats = () => {
    const stats = { high: 0, medium: 0, low: 0 };
    filteredData.forEach(point => {
      stats[point.priority] = (stats[point.priority] || 0) + 1;
    });
    return stats;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h3>Loading heatmap data...</h3>
      </div>
    );
  }

  const priorityStats = getPriorityStats();

  return (
    <div>
      <h3 style={{ marginBottom: '1rem' }}>Issue Density Heatmap</h3>
      <div className="filters">
        <div className="filter-row">
          <div className="filter-group">
            <label>🔍 Search</label>
            <input
              type="text"
              name="search"
              className="form-control"
              placeholder="Search by title or category"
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
              <option value="high">High ({heatmapData.filter(p => p.priority === 'high').length})</option>
              <option value="medium">Medium ({heatmapData.filter(p => p.priority === 'medium').length})</option>
              <option value="low">Low ({heatmapData.filter(p => p.priority === 'low').length})</option>
            </select>
          </div>

          {/* ✅ 3. UPDATE THE CATEGORY DROPDOWN */}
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


          {/* ✅ ADD THIS ENTIRE FILTER GROUP */}
          <div className="filter-group">
            <label>Department</label>
            <select
              name="department"
              className="form-control"
              value={filters.department}
              onChange={handleFilterChange}
              // Disable if a government user has only one option
              disabled={user?.user_type === 'government' && filteredDepartments.length === 1}
            >
              {/* Admin gets an "All Departments" option */}
              {user?.user_type === 'admin' && (
                <option value="">All Departments</option>
              )}
              
              {/* The dropdown is now correctly filtered */}
              {filteredDepartments.map(dept => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>


          
        </div>

        <div style={{ marginTop: '1rem' }}>
          <button
            onClick={clearFilters}
            style={{
              padding: '0.5rem 1rem',
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '1rem', marginTop: '1rem', color: '#666' }}>
        Showing {filteredData.length} of {heatmapData.length} issues
      </div>

      {/* Department Icons Legend */}
      {filters.department === '' && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h4 style={{ marginBottom: '1rem', color: '#333' }}>Department Icons</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
            {departments.map(dept => (
              <div key={dept.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.5rem' }}>{DEPARTMENT_ICONS[dept.name] || '🏛️'}</span>
                <span style={{ fontWeight: '500', fontSize: '0.875rem' }}>{dept.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Priority Distribution */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <h4 style={{ marginBottom: '1rem', color: '#333' }}>Priority Distribution</h4>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '24px', height: '24px', backgroundColor: '#dc3545', borderRadius: '4px', boxShadow: '0 2px 4px rgba(220,53,69,0.3)' }}></div>
            <span style={{ fontWeight: '500' }}>🔴 High Priority ({priorityStats.high})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '24px', height: '24px', backgroundColor: '#fd7e14', borderRadius: '4px', boxShadow: '0 2px 4px rgba(253,126,20,0.3)' }}></div>
            <span style={{ fontWeight: '500' }}>🟠 Medium Priority ({priorityStats.medium})</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '24px', height: '24px', backgroundColor: '#ffc107', borderRadius: '4px', boxShadow: '0 2px 4px rgba(255,193,7,0.3)' }}></div>
            <span style={{ fontWeight: '500' }}>🟡 Low Priority ({priorityStats.low})</span>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div style={{ height: '600px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 8px 16px rgba(0,0,0,0.15)', border: '1px solid #e0e0e0' }}>
        <MapContainer center={DEFAULT_MAP_CENTER} zoom={DEFAULT_MAP_ZOOM} style={{ width: '100%', height: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <HeatLayer points={filteredData} />
          <IssueMarkers points={filteredData} departments={departments} />
        </MapContainer>
      </div>

      {/* Instructions */}
      <div className="card" style={{ marginTop: '1rem' }}>
        <h4 style={{ color: '#333', marginBottom: '1rem' }}>How to Use This Heatmap</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div>
            <strong style={{ color: '#667eea', fontSize: '1rem' }}>Heat Intensity:</strong>
            <ul style={{ marginTop: '0.75rem', paddingLeft: '1.5rem', lineHeight: '1.8' }}>
              <li>🔵 Blue: Low density areas</li>
              <li>🟢 Green: Moderate density</li>
              <li>🟡 Yellow: Medium density</li>
              <li>🟠 Orange: High density</li>
              <li>🔴 Red: Critical hotspots</li>
            </ul>
          </div>
          <div>
            <strong style={{ color: '#667eea', fontSize: '1rem' }}>Department Icons:</strong>
            <ul style={{ marginTop: '0.75rem', paddingLeft: '1.5rem', lineHeight: '1.8' }}>
              <li>Each marker shows the responsible department</li>
              <li>Click markers for detailed issue information</li>
              <li>Filter by department to focus on specific areas</li>
              <li>Icon color matches issue category</li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Heatmap;
