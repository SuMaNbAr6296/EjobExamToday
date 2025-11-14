import React, { useState } from 'react';
import { complaintAPI } from '../services/api';
import './ComplaintForm.css';

const ComplaintForm = () => {
  const [formData, setFormData] = useState({
    complaintType: '',
    description: '',
    contactInfo: ''
  });
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'File size must be less than 5MB' });
        return;
      }
      setPhoto(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      // Create FormData for file upload
      const data = new FormData();
      data.append('complaintType', formData.complaintType);
      data.append('description', formData.description);
      data.append('contactInfo', formData.contactInfo);
      if (photo) {
        data.append('photo', photo);
      }

      const response = await complaintAPI.createComplaint(data);

      setMessage({
        type: 'success',
        text: 'Complaint submitted successfully! We will contact you soon.'
      });

      // Reset form
      setFormData({
        complaintType: '',
        description: '',
        contactInfo: ''
      });
      setPhoto(null);
      e.target.reset();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to submit complaint. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="complaint-form-container">
      <h2 className="form-title">Submit a Complaint</h2>
      <p className="form-subtitle">
        Fill out the form below to register your complaint. We'll get back to you as soon as possible.
      </p>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="complaint-form">
        <div className="form-group">
          <label htmlFor="complaintType">Complaint Type *</label>
          <select
            id="complaintType"
            name="complaintType"
            value={formData.complaintType}
            onChange={handleChange}
            required
          >
            <option value="">Select complaint type</option>
            <option value="Electricity">Electricity</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Water">Water</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your complaint in detail..."
            rows="5"
            minLength="10"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="contactInfo">Contact Info (Email or Phone) *</label>
          <input
            type="text"
            id="contactInfo"
            name="contactInfo"
            value={formData.contactInfo}
            onChange={handleChange}
            placeholder="email@example.com or +1234567890"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="photo">Upload Photo (Optional)</label>
          <input
            type="file"
            id="photo"
            name="photo"
            onChange={handleFileChange}
            accept="image/*"
          />
          {photo && (
            <p className="file-info">Selected: {photo.name}</p>
          )}
        </div>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Complaint'}
        </button>
      </form>
    </div>
  );
};

export default ComplaintForm;
