// frontend/src/components/citizen/ReportForm.js
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { categoriesAPI, reportsAPI } from '../../services/api';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../../utils/constants';
import CitizenNavigation from './CitizenNavigation';

// Fix marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom red marker for selected location
const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Map click handler component
const LocationSelector = ({ onLocationSelect, selectedPosition }) => {
  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      onLocationSelect({ lat, lng });
    },
  });

  return selectedPosition ? (
    <Marker position={[selectedPosition.lat, selectedPosition.lng]} icon={redIcon} />
  ) : null;
};

const ReportForm = () => {
  const [formData, setFormData] = useState({
    citizen: 1,
    category: '',
    title: '',
    description: '',
    latitude: '',
    longitude: '',
    address: '',
    full_address: '',
    city: '',
    state: '',
    postal_code: '',
    country: '',
    photo: null,
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [reportCount, setReportCount] = useState(1);
  const [error, setError] = useState('');
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [addressLoading, setAddressLoading] = useState(false);
  const [currentLocationLoading, setCurrentLocationLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
    getCurrentLocation(); // Automatically get current location on load   
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data);
    } catch (err) {
      setError('Failed to load categories');
    }
  };

  const getCurrentLocation = () => {
    console.log('🔴 getCurrentLocation function CALLED'); // Debug log
    setCurrentLocationLoading(true);

    const lat = 12.0132611;
    const lng = 79.8538278;

    console.log(`✅ Fixed location set to PEC: Latitude ${lat}, Longitude ${lng}`);

    handleLocationSelect({ lat, lng });
    setCurrentLocationLoading(false);
    console.log('🟢 getCurrentLocation function COMPLETED'); // Debug log
  };



  const reverseGeocode = async (lat, lng) => {
    try {
      setAddressLoading(true);
      const response = await fetch('http://localhost:8000/api/geocode/reverse/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ latitude: lat, longitude: lng }),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          address: data.formatted_address,
          full_address: data.full_address,
          city: data.city,
          state: data.state,
          postal_code: data.postal_code,
          country: data.country,
        };
      } else {
        throw new Error('Geocoding failed');
      }
    } catch (err) {
      console.error('Reverse geocoding error:', err);
      return {
        address: `Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        full_address: `Coordinates: ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        city: '',
        state: '',
        postal_code: '',
        country: '',
      };
    } finally {
      setAddressLoading(false);
    }
  };

  const handleLocationSelect = async (position) => {
    setSelectedPosition(position);
    setFormData(prev => ({
      ...prev,
      latitude: position.lat.toFixed(8),
      longitude: position.lng.toFixed(8),
    }));

    const addressData = await reverseGeocode(position.lat, position.lng);
    setFormData(prev => ({
      ...prev,
      ...addressData,
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      photo: file || null
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formDataObj = new FormData();

      // Append all required fields
      formDataObj.append('citizen', formData.citizen);
      formDataObj.append('category', formData.category);
      formDataObj.append('title', formData.title);
      formDataObj.append('description', formData.description);
      formDataObj.append('latitude', formData.latitude);
      formDataObj.append('longitude', formData.longitude);

      // Append optional text fields
      if (formData.address) formDataObj.append('address', formData.address);
      if (formData.full_address) formDataObj.append('full_address', formData.full_address);
      if (formData.city) formDataObj.append('city', formData.city);
      if (formData.state) formDataObj.append('state', formData.state);
      if (formData.postal_code) formDataObj.append('postal_code', formData.postal_code);
      if (formData.country) formDataObj.append('country', formData.country);

      // Append photo if exists
      if (formData.photo && formData.photo instanceof File) {
        formDataObj.append('photo', formData.photo);
      }

      const response = await reportsAPI.create(formDataObj);

      // Check if duplicate was detected
      if (response.data.is_duplicate) {
        setSuccess(true);
        setSuccessMessage(response.data.message);
        setIsDuplicate(true);
        setReportCount(response.data.user_report_count);
      } else {
        setSuccess(true);
        setSuccessMessage(response.data.message);
        setIsDuplicate(false);
      }

      // Reset form
      setFormData({
        citizen: formData.citizen,
        category: '',
        title: '',
        description: '',
        latitude: '',
        longitude: '',
        address: '',
        full_address: '',
        city: '',
        state: '',
        postal_code: '',
        country: '',
        photo: null,
      });
      setSelectedPosition(null);

      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = '';

    } catch (err) {
      console.error('Error submitting report:', err);

      // ✅ **THIS IS THE CORRECTED PART**
      if (err.response?.data?.error === 'already_reported') {
        // Show popup alert
        alert('⚠️ ' + "The issue is already reported by you.");
        setError("The issue is already reported by you.");
      } else {
        setError('Failed to submit report. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <>
        <CitizenNavigation />
        <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            width: '100%',
            maxWidth: '700px',
            padding: '3rem 2rem',
            background: 'white',
            borderRadius: '15px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
          }}>
            <div style={{ textAlign: 'center' }}>
              {/* Icon */}
              <div style={{
                fontSize: '5rem',
                marginBottom: '1.5rem',
                animation: 'fadeInScale 0.5s ease-out'
              }}>
                {isDuplicate ? '👥' : '✅'}
              </div>

              {/* Title */}
              <h2 style={{
                color: isDuplicate ? '#667eea' : '#28a745',
                marginBottom: '1rem',
                fontSize: '1.8rem',
                fontWeight: 'bold'
              }}>
                {isDuplicate ? 'Report Added to Existing Issue!' : 'Report Submitted Successfully!'}
              </h2>

              {/* Message */}
              <p style={{
                margin: '1rem auto',
                fontSize: '1.1rem',
                color: '#495057',
                maxWidth: '600px',
                lineHeight: '1.7'
              }}>
                {successMessage}
              </p>

              {/* Duplicate Info Card */}
              {isDuplicate ? (
                <div style={{
                  background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                  border: '2px solid #667eea',
                  borderRadius: '15px',
                  padding: '2rem',
                  margin: '2rem auto',
                  maxWidth: '550px',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.2)'
                }}>
                  <div style={{
                    fontSize: '3rem',
                    marginBottom: '1rem'
                  }}>
                    🔗
                  </div>
                  <h3 style={{
                    color: '#667eea',
                    margin: '0 0 1.5rem 0',
                    fontSize: '1.4rem',
                    fontWeight: 'bold'
                  }}>
                    Multiple Citizens Reported This Issue
                  </h3>
                  <div style={{
                    background: 'white',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    marginBottom: '1.5rem',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                  }}>
                    <div style={{
                      fontSize: '3rem',
                      fontWeight: 'bold',
                      color: '#667eea',
                      marginBottom: '0.5rem'
                    }}>
                      {reportCount}
                    </div>
                    <div style={{
                      color: '#6c757d',
                      fontSize: '1rem',
                      fontWeight: '500'
                    }}>
                      {reportCount === 1 ? 'Citizen has' : 'Citizens have'} reported this issue
                    </div>
                  </div>
                  <div style={{
                    background: 'rgba(102, 126, 234, 0.1)',
                    padding: '1rem',
                    borderRadius: '10px',
                    marginBottom: '1rem'
                  }}>
                    <p style={{
                      color: '#495057',
                      margin: 0,
                      fontSize: '1.05rem',
                      lineHeight: '1.6'
                    }}>
                      <strong style={{ color: '#667eea', fontSize: '1.1rem' }}>✓ Your voice matters!</strong>
                      <br />
                      <br />
                      With <strong>{reportCount} report{reportCount > 1 ? 's' : ''}</strong>, this issue has <strong style={{ color: '#667eea' }}>higher priority</strong>.
                      <br />
                      Our team will resolve it quickly!
                    </p>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    marginTop: '1rem',
                    padding: '0.75rem',
                    background: 'rgba(40, 167, 69, 0.1)',
                    borderRadius: '8px'
                  }}>
                    <span style={{ fontSize: '1.2rem' }}>⚡</span>
                    <span style={{ color: '#28a745', fontWeight: '600', fontSize: '0.95rem' }}>
                      Fast-tracked for resolution
                    </span>
                  </div>
                </div>
              ) : (
                /* Success Message for New Report */
                <div style={{
                  background: 'linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%)',
                  border: '2px solid #28a745',
                  borderRadius: '15px',
                  padding: '2rem',
                  margin: '2rem auto',
                  maxWidth: '550px',
                  boxShadow: '0 4px 15px rgba(40, 167, 69, 0.2)'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                    ⚡
                  </div>
                  <p style={{
                    color: '#155724',
                    margin: 0,
                    fontSize: '1.1rem',
                    lineHeight: '1.6',
                    fontWeight: '500'
                  }}>
                    Your report has been submitted to the concerned department.
                    <br />
                    <br />
                    <strong style={{ fontSize: '1.15rem' }}>We will address this issue soon!</strong>
                  </p>
                </div>
              )}

              {/* Action Button */}
              <button
                className="btn btn-primary"
                onClick={() => {
                  setSuccess(false);
                  setIsDuplicate(false);
                  setSuccessMessage('');
                  setReportCount(1);
                }}
                style={{
                  marginTop: '2rem',
                  padding: '1rem 3rem',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-3px)';
                  e.target.style.boxShadow = '0 6px 25px rgba(102, 126, 234, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.4)';
                }}
              >
                📝 Report Another Issue
              </button>
            </div>
          </div>
        </div>

        {/* Animation CSS */}
        <style>{`
          @keyframes fadeInScale {
            0% {
              opacity: 0;
              transform: scale(0.5);
            }
            100% {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}</style>
      </>
    );
  }

  return (
    <>
      <CitizenNavigation />
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{
          padding: '1rem 2rem',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ margin: 0 }}>Report a Civic Issue</h2>
          <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
            📍 Select a location on the map and fill in the details
          </p>
        </div>

        {/* Main Content */}
                <div style={{ flex: 1, display: 'flex', gap: '1px', backgroundColor: '#e9ecef' }}>
          {/* Left Panel - Map */}
          <div style={{ flex: 1, backgroundColor: '#fff', position: 'relative' }}>
            {/* ✅ BUTTON MOVED OUTSIDE - FIXED POSITIONING */}
            <div style={{ 
              position: 'fixed',
              top: '120px', 
              left: '20px', 
              zIndex: 10000,
              pointerEvents: 'auto'
            }}>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  alert('Button clicked!');
                  console.log('🔵 BUTTON CLICKED!');
                  
                  setCurrentLocationLoading(true);
                  const lat = 12.0132611;
                  const lng = 79.8538278;
                  console.log(`✅ Fixed location: Lat ${lat}, Lng ${lng}`);
                  handleLocationSelect({ lat, lng });
                  setCurrentLocationLoading(false);
                }}
                disabled={currentLocationLoading}
                style={{
                  fontSize: '0.875rem',
                  padding: '0.75rem 1rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: currentLocationLoading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                {currentLocationLoading ? (
                  <>
                    <span style={{
                      width: '16px',
                      height: '16px',
                      border: '2px solid #f3f3f3',
                      borderTop: '2px solid #667eea',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }}></span>
                    Getting Location...
                  </>
                ) : (
                  <>
                    📍 Use My Location
                  </>
                )}
              </button>
            </div>

            <MapContainer
              center={DEFAULT_MAP_CENTER}
              zoom={DEFAULT_MAP_ZOOM}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <LocationSelector
                onLocationSelect={handleLocationSelect}
                selectedPosition={selectedPosition}
              />
            </MapContainer>

            <div style={{
              position: 'absolute',
              bottom: '10px',
              right: '10px',
              backgroundColor: 'rgba(255,255,255,0.95)',
              padding: '0.75rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              maxWidth: '250px'
            }}>
              <strong>📍 How to select location:</strong>
              <br />
              • Click anywhere on the map
              <br />
              • Or use "My Location" button
            </div>
          </div>

          {/* Right Panel - Form */}
          <div style={{
            width: '450px',
            backgroundColor: '#fff',
            overflowY: 'auto',
            borderLeft: '1px solid #dee2e6'
          }}>
            <div style={{ padding: '2rem' }}>
              {error && (
                <div style={{
                  color: '#dc3545',
                  marginBottom: '1rem',
                  padding: '0.75rem',
                  background: '#f8d7da',
                  borderRadius: '8px',
                  border: '1px solid #f5c6cb'
                }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Location Info Card */}
                <div style={{
                  marginBottom: '1.5rem',
                  padding: '1rem',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '8px',
                  border: '1px solid #e9ecef'
                }}>
                  <h4 style={{
                    margin: '0 0 0.5rem 0',
                    fontSize: '1rem',
                    color: '#495057',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    📍 Selected Location
                  </h4>
                  {addressLoading ? (
                    <div style={{
                      color: '#6c757d',
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span style={{
                        width: '16px',
                        height: '16px',
                        border: '2px solid #f3f3f3',
                        borderTop: '2px solid #667eea',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }}></span>
                      🔍 Finding address...
                    </div>
                  ) : selectedPosition ? (
                    <div>
                      <div style={{ fontSize: '0.875rem', color: '#495057', fontWeight: '500' }}>
                        {formData.address || 'Address not found'}
                      </div>
                      {formData.city && (
                        <div style={{ fontSize: '0.75rem', color: '#6c757d', marginTop: '0.25rem' }}>
                          {formData.city}{formData.state && `, ${formData.state}`}
                        </div>
                      )}
                      <div style={{ fontSize: '0.75rem', color: '#6c757d', marginTop: '0.25rem', fontFamily: 'monospace' }}>
                        📐 {formData.latitude}, {formData.longitude}
                      </div>
                    </div>
                  ) : (
                    <div style={{ color: '#6c757d', fontSize: '0.875rem', fontStyle: 'italic' }}>
                      👆 Click on the map to select a location
                    </div>
                  )}
                </div>

                {/* Issue Category */}
                <div className="form-group">
                  <label htmlFor="category">Issue Category *</label>
                  <select
                    id="category"
                    name="category"
                    className="form-control"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name} ({category.department_name})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Issue Title */}
                <div className="form-group">
                  <label htmlFor="title">Issue Title *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    className="form-control"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Brief description of the issue"
                    required
                  />
                </div>

                {/* Description */}
                <div className="form-group">
                  <label htmlFor="description">Detailed Description *</label>
                  <textarea
                    id="description"
                    name="description"
                    className="form-control"
                    rows="4"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Provide detailed information about the issue"
                    required
                  />
                </div>

                {/* Photo Upload */}
                <div className="form-group">
                  <label htmlFor="photo">Upload Photo</label>
                  <input
                    type="file"
                    id="photo"
                    name="photo"
                    className="form-control"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <small style={{ color: '#666', fontSize: '0.875rem' }}>
                    📷 Upload a photo to help illustrate the issue
                  </small>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading || !selectedPosition}
                  style={{
                    width: '100%',
                    marginTop: '1rem',
                    padding: '0.75rem',
                    fontSize: '1rem',
                    fontWeight: 'bold'
                  }}
                >
                  {loading ? (
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <span style={{
                        width: '16px',
                        height: '16px',
                        border: '2px solid #f3f3f3',
                        borderTop: '2px solid #ffffff',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }}></span>
                      Submitting...
                    </span>
                  ) : 'Submit Report'}
                </button>

                {!selectedPosition && (
                  <div style={{
                    textAlign: 'center',
                    marginTop: '0.75rem',
                    fontSize: '0.875rem',
                    color: '#dc3545',
                    fontWeight: '500'
                  }}>
                    ⚠️ Please select a location on the map first
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>


        {/* Add CSS animation for spinner */}
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </>
  );
};

export default ReportForm;
