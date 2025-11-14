import React, { useState, useEffect } from 'react';
import { complaintAPI } from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    complaintType: '',
    search: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [updateData, setUpdateData] = useState({
    status: '',
    remarks: ''
  });

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [complaints, filters]);

  const fetchComplaints = async () => {
    try {
      const response = await complaintAPI.getAllComplaints();
      setComplaints(response.data.data);
      setFilteredComplaints(response.data.data);
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
      alert('Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...complaints];

    if (filters.status) {
      filtered = filtered.filter((c) => c.status === filters.status);
    }

    if (filters.complaintType) {
      filtered = filtered.filter((c) => c.complaintType === filters.complaintType);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.contactInfo.toLowerCase().includes(searchLower) ||
          c.description.toLowerCase().includes(searchLower)
      );
    }

    setFilteredComplaints(filtered);
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const resetFilters = () => {
    setFilters({
      status: '',
      complaintType: '',
      search: ''
    });
  };

  const startEdit = (complaint) => {
    setEditingId(complaint._id);
    setUpdateData({
      status: complaint.status,
      remarks: complaint.remarks || ''
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setUpdateData({ status: '', remarks: '' });
  };

  const handleUpdate = async (id) => {
    try {
      await complaintAPI.updateComplaintStatus(id, updateData);
      alert('Complaint updated successfully');
      setEditingId(null);
      fetchComplaints();
    } catch (error) {
      console.error('Failed to update complaint:', error);
      alert('Failed to update complaint');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await complaintAPI.deleteComplaint(id);
        alert('Complaint deleted successfully');
        fetchComplaints();
      } catch (error) {
        console.error('Failed to delete complaint:', error);
        alert('Failed to delete complaint');
      }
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

  if (loading) {
    return <div className="loading">Loading complaints...</div>;
  }

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">Admin Dashboard</h1>

      <div className="stats-container">
        <div className="stat-card">
          <h3>Total Complaints</h3>
          <p className="stat-number">{complaints.length}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-number pending">
            {complaints.filter((c) => c.status === 'Pending').length}
          </p>
        </div>
        <div className="stat-card">
          <h3>In Progress</h3>
          <p className="stat-number in-progress">
            {complaints.filter((c) => c.status === 'In Progress').length}
          </p>
        </div>
        <div className="stat-card">
          <h3>Resolved</h3>
          <p className="stat-number resolved">
            {complaints.filter((c) => c.status === 'Resolved').length}
          </p>
        </div>
      </div>

      <div className="filters-container">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Status</label>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="">All</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Complaint Type</label>
            <select name="complaintType" value={filters.complaintType} onChange={handleFilterChange}>
              <option value="">All</option>
              <option value="Electricity">Electricity</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Water">Water</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Search</label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by contact or description..."
            />
          </div>

          <div className="filter-group">
            <label>&nbsp;</label>
            <button onClick={resetFilters} className="reset-button">
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      <div className="complaints-section">
        <h3>Complaints ({filteredComplaints.length})</h3>

        {filteredComplaints.length === 0 ? (
          <p className="no-complaints">No complaints found</p>
        ) : (
          <div className="complaints-table-container">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Contact</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Photo</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredComplaints.map((complaint) => (
                  <tr key={complaint._id}>
                    <td>
                      <span className="type-badge">{complaint.complaintType}</span>
                    </td>
                    <td className="description-cell">{complaint.description}</td>
                    <td>{complaint.contactInfo}</td>
                    <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                    <td>
                      {editingId === complaint._id ? (
                        <select
                          value={updateData.status}
                          onChange={(e) =>
                            setUpdateData({ ...updateData, status: e.target.value })
                          }
                          className="status-select"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      ) : (
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(complaint.status) }}
                        >
                          {complaint.status}
                        </span>
                      )}
                    </td>
                    <td>
                      {complaint.photoUrl ? (
                        <a
                          href={`http://localhost:5000${complaint.photoUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="photo-link"
                        >
                          View
                        </a>
                      ) : (
                        <span className="no-photo">No photo</span>
                      )}
                    </td>
                    <td>
                      {editingId === complaint._id ? (
                        <div className="edit-actions">
                          <input
                            type="text"
                            value={updateData.remarks}
                            onChange={(e) =>
                              setUpdateData({ ...updateData, remarks: e.target.value })
                            }
                            placeholder="Add remarks..."
                            className="remarks-input"
                          />
                          <button
                            onClick={() => handleUpdate(complaint._id)}
                            className="save-button"
                          >
                            Save
                          </button>
                          <button onClick={cancelEdit} className="cancel-button">
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="action-buttons">
                          <button
                            onClick={() => startEdit(complaint)}
                            className="edit-button"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(complaint._id)}
                            className="delete-button"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
