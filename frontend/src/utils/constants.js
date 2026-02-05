export const ISSUE_STATUS = {
  SUBMITTED: 'submitted',
  ACKNOWLEDGED: 'acknowledged',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
};

export const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const STATUS_COLORS = {
  submitted: '#d4cd4a',      // Yellow/Gold
  acknowledged: '#3cd1d6', // Light Blue
  in_progress: '#d6723c',  // Orange
  resolved: '#28a745',     // Green (existing)
};

export const PRIORITY_COLORS = {
  low: '#ffcc00',    // Yellow
  medium: '#ffa500', // Orange  
  high: '#ff0000',   // Red
};

export const DEFAULT_MAP_CENTER = [11.9416, 79.8083]; // Puducherry coordinates
export const DEFAULT_MAP_ZOOM = 13;

// Add this new function at the end of the file
export const getStatusStyle = (status) => {
  const styles = {
    submitted: { backgroundColor: '#d4cd4a', color: 'white' },      // Yellow/Gold ✅
    acknowledged: { backgroundColor: '#3cd1d6', color: 'white' },  // Light Blue
    in_progress: { backgroundColor: '#d6723c', color: 'white' },   // Orange ✅
    resolved: { backgroundColor: '#28a745', color: 'white' },      // Green
  };
  return styles[status] || { backgroundColor: '#6c757d', color: 'white' };
};
