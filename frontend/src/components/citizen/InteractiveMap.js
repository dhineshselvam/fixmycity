import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { reportsAPI } from '../../services/api';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../../utils/constants';
import CitizenNavigation from './CitizenNavigation';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const InteractiveMap = () => {
  const { user } = useAuth();
  const currentUserId = user?.id;

  const [displayedReports, setDisplayedReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('public'); // 'public' or 'yours'

  useEffect(() => {
    if (currentUserId !== undefined) { // wait till user ID is available
      fetchReports();
    }
  }, [viewMode, currentUserId]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      if (viewMode === 'public') {
        // Fetch all reports, no filtering initially
        const response = await axios.get('http://localhost:8000/api/reports/?show_all=true', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`
          }
        });
        // Directly set all reports from backend as public reports
        setDisplayedReports(response.data);
      } else {
        // Fetch only user's reports
        const response = await reportsAPI.getAll();
        // Filter to keep only reports with matched citizen id
        const userReports = response.data.filter(report => report.citizen === currentUserId);
        setDisplayedReports(userReports);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      setDisplayedReports([]);
    } finally {
      setLoading(false);
    }
  };
  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted':
        return '#d4cd4a'; // Yellow/Gold
      case 'acknowledged':
        return '#3cd1d6'; // Light Blue/Cyan
      case 'in_progress':
        return '#d6723c'; // Orange
      case 'resolved':
        return '#28a745'; // Green
      default:
        return '#6c757d'; // Gray
    }
  };

  const createCustomIcon = (status) => {
    const color = getStatusColor(status);
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          background-color: ${color};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        "></div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });
  };

  if (loading) {
    return (
      <>
        <CitizenNavigation />
        <div className="container">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h2>Loading map...</h2>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <CitizenNavigation />
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '2rem 0 1rem 0', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Interactive Issue Map</h2>

          {/* View Toggle */}
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            background: 'white',
            padding: '0.25rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <button
              onClick={() => setViewMode('public')}
              style={{
                padding: '0.5rem 1.5rem',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                background: viewMode === 'public' ? '#667eea' : 'transparent',
                color: viewMode === 'public' ? 'white' : '#666',
                transition: 'all 0.2s'
              }}
            >
              🌍 Public Reports
            </button>
            <button
              onClick={() => setViewMode('yours')}
              style={{
                padding: '0.5rem 1.5rem',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                background: viewMode === 'yours' ? '#667eea' : 'transparent',
                color: viewMode === 'yours' ? 'white' : '#666',
                transition: 'all 0.2s'
              }}
            >
              👤 Your Reports
            </button>
          </div>
        </div>

        {/* Legend */}
        <div style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '1rem',
          padding: '1rem',
          background: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#d4cd4a' }}></div>
            <span style={{ fontSize: '0.875rem' }}>Submitted</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#3cd1d6' }}></div>
            <span style={{ fontSize: '0.875rem' }}>Acknowledged</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#d6723c' }}></div>
            <span style={{ fontSize: '0.875rem' }}>In Progress</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#28a745' }}></div>
            <span style={{ fontSize: '0.875rem' }}>Resolved</span>
          </div>
        </div>

        {/* Map */}
        <div style={{
          height: '600px',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <MapContainer center={DEFAULT_MAP_CENTER} zoom={DEFAULT_MAP_ZOOM} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {displayedReports.map(report => {
              if (!report.latitude || !report.longitude) return null;

              return (
                <Marker
                  key={report.id}
                  position={[parseFloat(report.latitude), parseFloat(report.longitude)]}
                  icon={createCustomIcon(report.status)}
                >
                  <Popup>
                    <div style={{ minWidth: '200px' }}>
                      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#333' }}>{report.title}</h3>
                      <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                        <strong>Category:</strong> {report.category_name}
                      </div>
                      <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                        <strong>Status:</strong>{' '}
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          background: getStatusColor(report.status),
                          color: 'white',
                          fontSize: '0.75rem'
                        }}>
                          {report.status.replace('_', ' ')}
                        </span>
                      </div>
                      {viewMode === 'public' && (
                        <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                          <strong>Reported by:</strong> {report.citizen_name}
                        </div>
                      )}
                      {report.address && (
                        <div style={{ marginBottom: '0.5rem', fontSize: '0.875rem', color: '#666' }}>
                          📍 {report.address}
                        </div>
                      )}
                      {report.user_report_count > 1 && (
                        <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#e7f3ff', borderRadius: '4px', fontSize: '0.875rem', color: '#0066cc' }}>
                          👥 Reported by {report.user_report_count} citizens
                        </div>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* Summary */}
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <strong>{viewMode === 'public' ? 'Total Public Issues' : 'Your Issues'} on Map:</strong> {displayedReports.filter(r => r.latitude && r.longitude).length}
          </div>
          {viewMode === 'yours' && displayedReports.length === 0 && (
            <span style={{ color: '#666', fontSize: '0.875rem' }}>
              You haven't reported any issues yet
            </span>
          )}
        </div>
      </div>
    </>
  );
};

export default InteractiveMap;
