const express = require('express');
const {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply protect middleware to all record routes
router.use(protect);

router
  .route('/')
  .get(authorize('Analyst', 'Admin'), getRecords)
  .post(authorize('Admin'), createRecord); // Only admin can create

router
  .route('/:id')
  .get(authorize('Analyst', 'Admin'), getRecord)
  .put(authorize('Admin'), updateRecord)    // Only admin can update
  .delete(authorize('Admin'), deleteRecord); // Only admin can delete

module.exports = router;
