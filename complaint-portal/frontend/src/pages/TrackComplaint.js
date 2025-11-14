import React, { useState } from 'react';
import { complaintAPI } from '../services/api';
import './TrackComplaint.css';

const TrackComplaint = () => {
  const [contactInfo, setContactInfo] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSearch = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      const response = await complaintAPI.getUserComplaints(contactInfo);
      setComplaints(response.data.data);

      if (response.data.data.length === 0) {
        setMessage({
          type: 'info',
          text: 'No complaints found for this contact information.'
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to fetch complaints.'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return '#ff9800';
      case 'In Progress':
        return '#2196f3';
      case 'Resolved':
        return '#4caf50';
      default:
        return '#666';
    }
  };

  return (
    <div className="track-container">
      <h2 className="track-title">Track Your Complaints</h2>
      <p className="track-subtitle">
        Enter your contact information to view the status of your complaints
      </p>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          value={contactInfo}
          onChange={(e) => setContactInfo(e.target.value)}
          placeholder="Enter your email or phone number"
          required
          className="search-input"
        />
        <button type="submit" className="search-button" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {complaints.length > 0 && (
        <div className="complaints-list">
          <h3>Your Complaints ({complaints.length})</h3>
          {complaints.map((complaint) => (
            <div key={complaint._id} className="complaint-card">
              <div className="complaint-header">
                <span className="complaint-type">{complaint.complaintType}</span>
                <span
                  className="complaint-status"
                  style={{ backgroundColor: getStatusColor(complaint.status) }}
                >
                  {complaint.status}
                </span>
              </div>
              <p className="complaint-description">{complaint.description}</p>
              <div className="complaint-footer">
                <span className="complaint-date">
                  Submitted: {new Date(complaint.createdAt).toLocaleDateString()}
                </span>
                <span className="complaint-contact">{complaint.contactInfo}</span>
              </div>
              {complaint.remarks && (
                <div className="complaint-remarks">
                  <strong>Admin Remarks:</strong> {complaint.remarks}
                </div>
              )}
              {complaint.photoUrl && (
                <div className="complaint-photo">
                  <img
                    src={`http://localhost:5000${complaint.photoUrl}`}
                    alt="Complaint evidence"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TrackComplaint;
