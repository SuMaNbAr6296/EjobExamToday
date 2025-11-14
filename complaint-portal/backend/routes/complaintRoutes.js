const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
  getUserComplaints
} = require('../controllers/complaintController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.post('/', upload.single('photo'), createComplaint);
router.get('/user/:contactInfo', getUserComplaints);
router.get('/:id', getComplaintById);

// Protected routes (Admin only)
router.get('/', protect, getAllComplaints);
router.put('/:id', protect, updateComplaintStatus);
router.delete('/:id', protect, deleteComplaint);

module.exports = router;
